"use server";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { EncryptedPDFError, PDFDocument } from "pdf-lib";
import {
  CONSENT_TEXT,
  CONSENT_VERSION,
  MAX_PDF_BYTES,
  MAX_PDF_PAGES,
  MAX_PHOTO_BYTES,
  MAX_SIGNATURE_BYTES,
  NAME_MAX,
  NAME_MIN,
} from "@/lib/signing/rules";
import { scheduleCleanup } from "@/lib/signing/cleanup";
import { appendSignaturePage } from "@/lib/signing/signature-page";
import { DOCUMENTS_BUCKET, getAdminClient } from "@/lib/supabase/admin";

/*
 * Candidate submission server actions.
 * Anyone can call these, so every input is treated as untrusted and re-checked.
 */

type Fail = { ok: false; error: string };

const LIMITS = { upload: 10, submit: 5 }; // per anonymised IP address, per hour
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const GENERIC_ERROR = "Something went wrong on our side. Please try again in a few minutes.";

async function clientFingerprint() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.SUBMISSION_HASH_SALT;
  if (!salt) throw new Error("SUBMISSION_HASH_SALT is not set.");
  return {
    ipHash: createHash("sha256").update(`${salt}:${ip}`).digest("hex"),
    userAgent: (h.get("user-agent") ?? "").slice(0, 400) || null,
  };
}

/** Records an attempt and reports whether this visitor is over the hourly limit. */
async function overLimit(action: keyof typeof LIMITS, ipHash: string): Promise<boolean> {
  const db = getAdminClient();
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error } = await db
    .from("request_log")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .eq("action", action)
    .gte("created_at", since);
  if (error) throw error;
  if ((count ?? 0) >= LIMITS[action]) return true;
  const { error: insertError } = await db.from("request_log").insert({ action, ip_hash: ipHash });
  if (insertError) throw insertError;
  return false;
}

const incomingPath = (id: string) => `incoming/${id}/original.pdf`;

/** Step 1: give the browser a one-time token to upload one PDF directly to private storage. */
export async function requestUpload(input: {
  fileName: string;
  size: number;
}): Promise<{ ok: true; submissionId: string; path: string; token: string } | Fail> {
  try {
    if (typeof input?.fileName !== "string" || !/\.pdf$/i.test(input.fileName.trim())) {
      return { ok: false, error: "Please choose a PDF file." };
    }
    if (typeof input.size !== "number" || input.size <= 0 || input.size > MAX_PDF_BYTES) {
      return { ok: false, error: "The PDF must be smaller than 10 MB." };
    }
    const { ipHash } = await clientFingerprint();
    if (await overLimit("upload", ipHash)) {
      return { ok: false, error: "Too many uploads from your connection. Please try again in an hour." };
    }
    const submissionId = randomUUID();
    scheduleCleanup();
    const path = incomingPath(submissionId);
    const { data, error } = await getAdminClient().storage.from(DOCUMENTS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw error ?? new Error("No upload URL");
    return { ok: true, submissionId, path, token: data.token };
  } catch (error) {
    console.error("requestUpload failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export type SubmitResult =
  | { ok: true; reference: string; signedAt: string; downloadUrl: string; downloadName: string }
  | Fail;

/** Step 2: check everything, add the signature page, store the signed PDF and record the submission. */
export async function submitSignature(form: FormData): Promise<SubmitResult> {
  const db = getAdminClient;
  try {
    // ---- Validate inputs ----
    const submissionId = String(form.get("submissionId") ?? "");
    const fullName = String(form.get("fullName") ?? "").trim().replace(/\s+/g, " ");
    const documentName = cleanFileName(String(form.get("documentName") ?? ""));
    const consent = form.get("consent") === "yes";
    const photo = form.get("photo");
    const signature = form.get("signature");

    if (!UUID.test(submissionId)) return { ok: false, error: "Your upload has expired. Please choose the PDF again." };
    if (fullName.length < NAME_MIN || fullName.length > NAME_MAX) return { ok: false, error: "Please enter your full legal name." };
    if (!consent) return { ok: false, error: "Please tick the box to confirm your consent." };
    if (!(photo instanceof File) || photo.size === 0 || photo.size > MAX_PHOTO_BYTES) {
      return { ok: false, error: "Please add a passport photograph (JPG or PNG)." };
    }
    if (!(signature instanceof File) || signature.size === 0 || signature.size > MAX_SIGNATURE_BYTES) {
      return { ok: false, error: "Please add your signature." };
    }
    const photoBytes = new Uint8Array(await photo.arrayBuffer());
    const signatureBytes = new Uint8Array(await signature.arrayBuffer());
    const photoType = isJpeg(photoBytes) ? "image/jpeg" : isPng(photoBytes) ? "image/png" : null;
    if (!photoType) return { ok: false, error: "The photograph must be a JPG or PNG image." };
    if (!isPng(signatureBytes)) return { ok: false, error: "Please add your signature again." };

    const { ipHash, userAgent } = await clientFingerprint();
    if (await overLimit("submit", ipHash)) {
      return { ok: false, error: "Too many submissions from your connection. Please try again in an hour." };
    }

    // ---- Fetch and check the uploaded PDF ----
    const storage = db().storage.from(DOCUMENTS_BUCKET);
    const { data: existing } = await db().from("submissions").select("id").eq("id", submissionId).maybeSingle();
    if (existing) return { ok: false, error: "This document has already been submitted." };

    const { data: blob, error: downloadError } = await storage.download(incomingPath(submissionId));
    if (downloadError || !blob) return { ok: false, error: "We couldn't find your uploaded PDF. Please choose it again." };
    const original = new Uint8Array(await blob.arrayBuffer());
    if (original.length > MAX_PDF_BYTES || !startsWith(original, "%PDF-")) {
      return { ok: false, error: "This file isn't a valid PDF. Please choose another file." };
    }

    const passwordError = { ok: false as const, error: "This PDF is password-protected or restricted. Please upload a version without a password." };
    // Protected PDFs declare an /Encrypt entry. Check before parsing, because some
    // encrypted files fail to parse with a generic error.
    if (Buffer.from(original).toString("latin1").includes("/Encrypt")) return passwordError;
    let pdf: PDFDocument;
    try {
      // Open with encryption checks relaxed, then ask directly: pdf-lib's own
      // EncryptedPDFError is not reliably detectable with instanceof.
      pdf = await PDFDocument.load(original, { updateMetadata: false, ignoreEncryption: true });
    } catch (error) {
      if (error instanceof EncryptedPDFError || /encrypted/i.test(String((error as Error)?.message))) return passwordError;
      return { ok: false, error: "This PDF couldn't be read. Please check the file and try again." };
    }
    // Encrypted PDFs (including "restricted" ones that open without a password) can't be signed safely.
    if (pdf.isEncrypted) return passwordError;
    const originalPages = pdf.getPageCount();
    if (originalPages < 1 || originalPages > MAX_PDF_PAGES) {
      return { ok: false, error: `The PDF must have between 1 and ${MAX_PDF_PAGES} pages.` };
    }

    // ---- Build the signed PDF ----
    const signedAt = new Date();
    const reference = makeReference(signedAt);
    const originalSha256 = sha256(original);
    await appendSignaturePage(pdf, {
      reference,
      documentName,
      originalPages,
      originalSha256,
      candidateName: fullName,
      signedAt,
      consentText: CONSENT_TEXT,
      photo: { bytes: photoBytes, type: photoType },
      signaturePng: signatureBytes,
    });
    pdf.setSubject(`Signed with Grooveli Sign. Reference ${reference}.`);
    pdf.setProducer("Grooveli Sign");
    pdf.setModificationDate(signedAt);
    const signed = await pdf.save();
    const signedSha256 = sha256(signed);

    // ---- Store files and record the submission ----
    const base = `submissions/${submissionId}`;
    const originalPath = `${base}/original.pdf`;
    const signedPath = `${base}/signed.pdf`;

    const { error: moveError } = await storage.move(incomingPath(submissionId), originalPath);
    if (moveError) throw moveError;
    const { error: uploadError } = await storage.upload(signedPath, signed, { contentType: "application/pdf", upsert: false });
    if (uploadError) throw uploadError;

    const { error: insertError } = await db().from("submissions").insert({
      id: submissionId,
      reference,
      candidate_name: fullName,
      document_name: documentName,
      document_pages: originalPages,
      original_sha256: originalSha256,
      signed_sha256: signedSha256,
      original_path: originalPath,
      signed_path: signedPath,
      consent_version: CONSENT_VERSION,
      consent_text: CONSENT_TEXT,
      signed_at: signedAt.toISOString(),
      ip_hash: ipHash,
      user_agent: userAgent,
    });
    if (insertError) {
      // Don't leave files without a record (the clean-up would also catch them later).
      await storage.remove([signedPath, originalPath]);
      throw insertError;
    }

    // ---- Short-lived download link for the candidate's own copy ----
    const downloadName = `${documentName.replace(/\.pdf$/i, "")}-signed-${reference}.pdf`;
    const { data: link, error: linkError } = await storage.createSignedUrl(signedPath, 15 * 60, { download: downloadName });
    if (linkError || !link) throw linkError ?? new Error("No download link");

    return { ok: true, reference, signedAt: signedAt.toISOString(), downloadUrl: link.signedUrl, downloadName };
  } catch (error) {
    console.error("submitSignature failed", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

// ---- helpers ----

function sha256(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}

/** e.g. GS-20261204-7KQ2MX (no easily confused characters). */
function makeReference(date: Date) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const random = Array.from(randomBytes(6), (b) => alphabet[b % alphabet.length]).join("");
  return `GS-${date.toISOString().slice(0, 10).replaceAll("-", "")}-${random}`;
}

function cleanFileName(name: string) {
  const cleaned = name.replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  return cleaned || "document.pdf";
}

function startsWith(bytes: Uint8Array, text: string) {
  return text.split("").every((c, i) => bytes[i] === c.charCodeAt(0));
}

const isJpeg = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const isPng = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
