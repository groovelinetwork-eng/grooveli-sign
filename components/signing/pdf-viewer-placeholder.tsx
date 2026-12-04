import { Card } from "@/components/ui/card";
import { DocumentIcon } from "@/components/ui/icons";

/** Stand-in for the real PDF viewer, which will be added in a later milestone. */
export function PdfViewerPlaceholder({ title }: { title: string }) {
  const lineWidths = ["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-10/12", "w-3/5"];

  return (
    <Card className="overflow-hidden" aria-labelledby="viewer-title">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/80 px-4 py-3 sm:px-5">
        <h2 id="viewer-title" className="flex min-w-0 items-center gap-2 text-sm font-medium text-brand-950">
          <DocumentIcon className="size-4 shrink-0 text-brand-600" />
          <span className="truncate">{title}.pdf</span>
        </h2>
        <span className="shrink-0 rounded-full bg-zinc-200/70 px-2.5 py-0.5 text-xs font-medium text-zinc-600">Preview placeholder</span>
      </div>

      <div className="bg-[radial-gradient(circle_at_top,var(--color-brand-50),transparent_60%)] p-4 sm:p-8">
        {/* A mock page so candidates can picture the document */}
        <div
          className="relative mx-auto aspect-[1/1.2] max-h-[560px] w-full max-w-md rounded-md border border-zinc-200 bg-white p-6 shadow-lg shadow-brand-900/5 sm:aspect-[1/1.414] sm:p-10"
          role="img"
          aria-label="Placeholder for the document preview. The actual PDF will be shown here in a later version."
        >
          <div className="h-3 w-2/5 rounded bg-brand-200" />
          <div className="mt-2 h-2 w-1/4 rounded bg-zinc-200" />
          <div className="mt-6 space-y-2.5">
            {lineWidths.map((w, i) => (
              <div key={i} className={`h-2 rounded bg-zinc-100 ${w}`} />
            ))}
          </div>
          <div className="mt-6 space-y-2.5">
            {lineWidths.slice(0, 5).map((w, i) => (
              <div key={i} className={`h-2 rounded bg-zinc-100 ${w}`} />
            ))}
          </div>
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between sm:inset-x-10 sm:bottom-10">
            <div className="w-2/5 border-t border-dashed border-zinc-300 pt-1.5 text-[10px] text-zinc-400">Signature</div>
            <div className="w-1/4 border-t border-dashed border-zinc-300 pt-1.5 text-[10px] text-zinc-400">Date</div>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-zinc-500">The full document viewer will appear here in a future version.</p>
      </div>
    </Card>
  );
}
