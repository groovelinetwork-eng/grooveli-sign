"use server";

import { requireHr } from "@/lib/auth/hr";
import { createUserClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Creates a 2-minute download link for a submission's signed or original PDF.
 * Re-checks HR access, then reads the record and file as the signed-in user,
 * so database rules apply as well.
 */
export async function getSubmissionDownload(
  id: string,
  kind: "signed" | "original",
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireHr();
  if (!UUID.test(String(id)) || (kind !== "signed" && kind !== "original")) return { ok: false, error: "Invalid request." };

  const db = await createUserClient();
  const { data: row } = await db
    .from("submissions")
    .select("reference, document_name, signed_path, original_path")
    .eq("id", id)
    .maybeSingle();
  if (!row) return { ok: false, error: "Submission not found." };

  const base = row.document_name.replace(/\.pdf$/i, "");
  const name = kind === "signed" ? `${base}-signed-${row.reference}.pdf` : `${base}-original-${row.reference}.pdf`;
  const { data, error } = await db.storage
    .from("signing-documents")
    .createSignedUrl(kind === "signed" ? row.signed_path : row.original_path, 120, { download: name });
  if (error || !data) {
    console.error("download link failed", error);
    return { ok: false, error: "The file couldn't be opened. Please try again." };
  }
  return { ok: true, url: data.signedUrl };
}
