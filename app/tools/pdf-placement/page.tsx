import type { Metadata } from "next";
import Link from "next/link";
import { PlacementTool } from "@/components/pdf/placement-tool";
import { Logo } from "@/components/ui/logo";
import { SampleDataNotice } from "@/components/ui/sample-data-notice";
import { sampleTestTemplate } from "@/lib/pdf/templates";

export const metadata: Metadata = {
  title: "PDF placement tool",
  robots: { index: false, follow: false },
};

/** Internal setup tool for measuring where the photo and signature go on a PDF. */
export default function PdfPlacementToolPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-brand-600">
            <Logo />
          </Link>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">Internal setup tool</span>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-950">PDF placement tool</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-600">
            Open a PDF and drag boxes where the passport photograph, signature, name and date should be placed. Copy the
            result into a template file in <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">lib/pdf/templates</code>.
          </p>
        </div>
        <SampleDataNotice>
          Any PDF you open here stays on this device. Nothing is uploaded or saved.
        </SampleDataNotice>
        <PlacementTool sampleTemplate={sampleTestTemplate} />
      </main>
    </div>
  );
}
