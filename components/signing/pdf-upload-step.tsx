"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { DocumentIcon, UploadIcon } from "@/components/ui/icons";
import { MAX_PDF_BYTES } from "@/lib/signing/rules";
import { cn } from "@/lib/utils";

export type ChosenPdf = { name: string; size: number; data: Uint8Array };

/** Step 1 for candidates: choose the PDF they've been asked to sign. Nothing is uploaded yet. */
export function PdfUploadStep({ onChosen }: { onChosen: (pdf: ChosenPdf) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    const looksLikePdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!looksLikePdf) return setError("Please choose a PDF file.");
    if (file.size > MAX_PDF_BYTES) return setError("This PDF is larger than 10 MB. Please choose a smaller file.");
    if (file.size === 0) return setError("This file is empty.");
    setReading(true);
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      const header = new TextDecoder().decode(data.slice(0, 5));
      if (header !== "%PDF-") return setError("This file isn't a valid PDF.");
      // Password-protected and restricted PDFs declare an /Encrypt entry. The server checks this properly too.
      if (new TextDecoder("latin1").decode(data).includes("/Encrypt")) {
        return setError("This PDF is password-protected or restricted. Please upload a version without a password.");
      }
      onChosen({ name: file.name, size: file.size, data });
    } finally {
      setReading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-2xl p-5 sm:p-8" aria-labelledby="upload-title">
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <DocumentIcon className="size-5" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-accent-600">Step 1 of 2</p>
          <h1 id="upload-title" className="mt-1 text-xl font-semibold tracking-tight text-brand-950 sm:text-2xl">
            Choose the document to sign
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Upload the PDF you&apos;ve been asked to sign. You&apos;ll be able to read it before adding your photograph and
            signature. Nothing is sent until you press Submit.
          </p>
        </div>
      </div>

      <label
        htmlFor="document-pdf"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-12 text-center transition-colors",
          "has-[:focus-visible]:border-brand-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500/30",
          dragging ? "border-brand-500 bg-brand-50" : "border-zinc-300 bg-zinc-50/50 hover:border-brand-300 hover:bg-brand-50/50",
          error && "border-rose-400",
        )}
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm ring-1 ring-zinc-200">
          <UploadIcon className="size-6" />
        </span>
        <span className="mt-4 text-base font-medium text-brand-950">
          {reading ? (
            "Opening…"
          ) : (
            <>
              <span className="text-brand-700 underline decoration-brand-300 underline-offset-2">Choose a PDF</span>
              <span className="hidden sm:inline"> or drag it here</span>
            </>
          )}
        </span>
        <span id="document-pdf-hint" className="mt-1 text-xs text-zinc-500">
          PDF only, up to 10 MB. Password-protected PDFs can&apos;t be signed.
        </span>
        <input
          id="document-pdf"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-describedby={cn("document-pdf-hint", error && "document-pdf-error") || undefined}
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && (
        <p id="document-pdf-error" role="alert" className="mt-3 text-sm text-rose-700">
          {error}
        </p>
      )}
    </Card>
  );
}
