"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { PdfViewer, type PdfSource } from "@/components/pdf/pdf-viewer";
import { PlacementGuides } from "@/components/pdf/placement-guides";
import { SigningForm, type SigningValues } from "@/components/signing/signing-form";
import { Card } from "@/components/ui/card";
import { AlertIcon, DownloadIcon, TargetIcon } from "@/components/ui/icons";
import { dataUrlToBytes, downloadPdf, photoToJpeg } from "@/lib/pdf/browser-images";
import { completeDocument } from "@/lib/pdf/complete-document";
import { validatePlacement, type DocumentTemplate, type PageSize } from "@/lib/pdf/placement";
import { cn } from "@/lib/utils";

type View = "original" | "completed";

/**
 * The candidate signing screen: document viewer on one side, signing steps on the other.
 * The completed PDF is built in the browser for testing only; nothing is uploaded or saved.
 */
export function SigningWorkspace({
  template,
  header,
  successHref,
}: {
  template: DocumentTemplate;
  header?: ReactNode;
  successHref: string;
}) {
  const viewerSectionRef = useRef<HTMLElement>(null);
  const [completedPdf, setCompletedPdf] = useState<Uint8Array | null>(null);
  const [view, setView] = useState<View>("original");
  const [showGuides, setShowGuides] = useState(false);
  const [placementProblems, setPlacementProblems] = useState<string[]>([]);

  const activeView: View = view === "completed" && completedPdf ? "completed" : "original";
  const source = useMemo<PdfSource>(
    () => (activeView === "completed" && completedPdf ? { data: completedPdf } : { url: template.pdfUrl }),
    [activeView, completedPdf, template.pdfUrl],
  );
  const downloadName = `${template.id}-completed-TEST.pdf`;

  const handleLoad = useCallback(
    ({ pageSizes }: { pageSizes: PageSize[] }) => {
      if (activeView === "original") setPlacementProblems(validatePlacement(template.fields, pageSizes));
    },
    [activeView, template.fields],
  );

  async function generateTestPdf({ fullName, photo, signature }: SigningValues) {
    const response = await fetch(template.pdfUrl);
    if (!response.ok) throw new Error("The original document could not be loaded.");
    const [original, photoJpeg, signaturePng] = await Promise.all([
      response.arrayBuffer(),
      photoToJpeg(photo),
      dataUrlToBytes(signature),
    ]);
    const signedDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    const bytes = await completeDocument(
      original,
      template,
      { photo: photoJpeg, signaturePng, fullName, signedDate },
      { testStamp: true },
    );
    setCompletedPdf(bytes);
    setView("completed");
    requestAnimationFrame(() => viewerSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function clearTestPdf() {
    if (completedPdf) {
      setCompletedPdf(null);
      setView("original");
    }
  }

  const tabClass = (active: boolean) =>
    cn(
      "rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-40",
      active ? "bg-white text-brand-900 shadow-sm" : "text-zinc-600 hover:text-brand-900",
    );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start">
      <div className="space-y-6 lg:col-span-3">
        {header}

        <Card className="overflow-hidden scroll-mt-20" aria-labelledby="viewer-title" ref={viewerSectionRef}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h2 id="viewer-title" className="truncate text-sm font-semibold text-brand-950">
                {template.title}
              </h2>
              {template.isSample && <p className="text-xs text-rose-700">Test document. Not a real undertaking.</p>}
            </div>
            <div role="group" aria-label="Choose which version to view" className="flex rounded-lg bg-zinc-100 p-1">
              <button type="button" className={tabClass(activeView === "original")} aria-pressed={activeView === "original"} onClick={() => setView("original")}>
                Original
              </button>
              <button
                type="button"
                className={tabClass(activeView === "completed")}
                aria-pressed={activeView === "completed"}
                onClick={() => setView("completed")}
                disabled={!completedPdf}
                title={completedPdf ? undefined : "Generate a test PDF first"}
              >
                Completed (test)
              </button>
            </div>
          </div>

          {placementProblems.length > 0 && (
            <div role="alert" className="flex gap-2 border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:px-5">
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-medium">The placement template doesn&apos;t match this PDF.</p>
                <ul className="mt-1 list-disc pl-5 text-xs">
                  {placementProblems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <PdfViewer
            key={activeView}
            source={source}
            title={activeView === "completed" ? `${template.title}, completed test copy` : template.title}
            onLoad={handleLoad}
            className="h-[70vh] max-h-[900px] min-h-[440px]"
            renderPageOverlay={
              showGuides
                ? ({ pageNumber, viewport }) => <PlacementGuides fields={template.fields} pageNumber={pageNumber} viewport={viewport} />
                : undefined
            }
            toolbarExtra={
              <>
                <button
                  type="button"
                  onClick={() => setShowGuides((v) => !v)}
                  aria-pressed={showGuides}
                  title="Show placement areas"
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-brand-600",
                    showGuides ? "bg-accent-50 text-accent-700" : "text-zinc-700 hover:bg-zinc-100",
                  )}
                >
                  <TargetIcon className="size-5" />
                  <span className="sr-only">Show placement areas</span>
                </button>
                {activeView === "completed" && completedPdf && (
                  <button
                    type="button"
                    onClick={() => downloadPdf(completedPdf, downloadName)}
                    title="Download test PDF"
                    className="inline-flex size-9 items-center justify-center rounded-lg text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-brand-600"
                  >
                    <DownloadIcon className="size-5" />
                    <span className="sr-only">Download test PDF</span>
                  </button>
                )}
              </>
            }
          />
        </Card>
      </div>

      <div className="lg:sticky lg:top-24 lg:col-span-2">
        <SigningForm
          successHref={successHref}
          onGenerateTestPdf={generateTestPdf}
          hasTestPdf={!!completedPdf}
          onDownloadTestPdf={() => completedPdf && downloadPdf(completedPdf, downloadName)}
          onValuesChange={clearTestPdf}
        />
      </div>
    </div>
  );
}
