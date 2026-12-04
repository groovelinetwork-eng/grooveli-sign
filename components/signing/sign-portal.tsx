"use client";

import { useMemo, useState } from "react";
import { requestUpload, submitSignature } from "@/app/sign/actions";
import { PdfViewer, type PdfSource } from "@/components/pdf/pdf-viewer";
import { PdfUploadStep, type ChosenPdf } from "@/components/signing/pdf-upload-step";
import { SigningForm, type SigningValues } from "@/components/signing/signing-form";
import { SubmissionSuccess } from "@/components/signing/submission-success";
import { Card } from "@/components/ui/card";
import { DocumentIcon } from "@/components/ui/icons";
import { dataUrlToBytes, photoToJpeg } from "@/lib/pdf/browser-images";
import { formatBytes } from "@/lib/signing/rules";
import { getBrowserClient } from "@/lib/supabase/browser";

type Done = { reference: string; signedAt: string; downloadUrl: string; downloadName: string; documentName: string };

const BUCKET = "signing-documents";

/**
 * Candidate signing portal: choose any PDF, read it, add name, photo and
 * signature, then submit. On submit the PDF is uploaded to private storage and
 * the server adds a signature page and records the submission.
 */
export function SignPortal() {
  const [pdf, setPdf] = useState<ChosenPdf | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [progress, setProgress] = useState("Submitting…");
  const [done, setDone] = useState<Done | null>(null);

  const source = useMemo<PdfSource | null>(() => (pdf ? { data: pdf.data } : null), [pdf]);

  function reset() {
    setPdf(null);
    setPageCount(null);
    setDone(null);
    window.scrollTo({ top: 0 });
  }

  async function submit(values: SigningValues) {
    if (!pdf) throw new Error("Please choose a PDF first.");

    // 1. Upload the PDF straight to private storage with a one-time token.
    setProgress("Uploading document…");
    const slot = await requestUpload({ fileName: pdf.name, size: pdf.size });
    if (!slot.ok) throw new Error(slot.error);
    const { error: uploadError } = await getBrowserClient()
      .storage.from(BUCKET)
      .uploadToSignedUrl(slot.path, slot.token, new Blob([pdf.data as BlobPart], { type: "application/pdf" }), {
        contentType: "application/pdf",
      });
    if (uploadError) {
      console.error(uploadError);
      throw new Error("Your document couldn't be uploaded. Please check your connection and try again.");
    }

    // 2. Send the photo, signature and details; the server builds and stores the signed PDF.
    setProgress("Adding your signature…");
    const [photo, signature] = await Promise.all([photoToJpeg(values.photo, 900), dataUrlToBytes(values.signature)]);
    const form = new FormData();
    form.set("submissionId", slot.submissionId);
    form.set("fullName", values.fullName);
    form.set("consent", "yes");
    form.set("documentName", pdf.name);
    form.set("photo", new Blob([photo.bytes as BlobPart], { type: "image/jpeg" }), "photo.jpg");
    form.set("signature", new Blob([signature as BlobPart], { type: "image/png" }), "signature.png");
    const result = await submitSignature(form);
    if (!result.ok) throw new Error(result.error);

    setDone({ ...result, documentName: pdf.name });
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.getElementById("success-title")?.focus());
  }

  if (done) return <SubmissionSuccess {...done} onStartAgain={reset} />;
  if (!pdf || !source) return <PdfUploadStep onChosen={setPdf} />;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start">
      <div className="space-y-6 lg:col-span-3">
        <Card className="flex flex-wrap items-center gap-4 p-4 sm:p-5" aria-label="Chosen document">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <DocumentIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-accent-600">Step 2 of 2 · Read and sign</p>
            <h1 className="mt-0.5 truncate text-lg font-semibold text-brand-950" title={pdf.name}>
              {pdf.name}
            </h1>
            <p className="text-xs text-zinc-500">
              {pageCount ? `${pageCount} ${pageCount === 1 ? "page" : "pages"} · ` : ""}
              {formatBytes(pdf.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            Choose a different file
          </button>
        </Card>

        <Card className="overflow-hidden">
          <PdfViewer
            key={`${pdf.name}:${pdf.size}`}
            source={source}
            title={pdf.name}
            onLoad={({ numPages }) => setPageCount(numPages)}
            className="h-[70vh] max-h-[900px] min-h-[440px]"
          />
        </Card>
      </div>

      <div className="lg:sticky lg:top-24 lg:col-span-2">
        <SigningForm
          onSubmit={submit}
          submittingLabel={progress}
          privacyHref="/privacy"
          footerNote="When you submit, your document, name, photograph and signature are sent securely to Grooveli Network. A signature page is added to the end of your document."
        />
      </div>
    </div>
  );
}
