import type { Metadata } from "next";
import { DocumentSummary } from "@/components/signing/document-summary";
import { PdfViewerPlaceholder } from "@/components/signing/pdf-viewer-placeholder";
import { SigningForm } from "@/components/signing/signing-form";
import { SampleDataNotice } from "@/components/ui/sample-data-notice";
import { sampleDocument } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Sign your undertaking (demo)",
};

export default function SignDemoPage() {
  return (
    <div className="space-y-6">
      <SampleDataNotice>
        This is a <strong className="font-semibold">demonstration</strong> of the candidate signing experience. No
        information you enter is sent or saved.
      </SampleDataNotice>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start">
        <div className="space-y-6 lg:col-span-3">
          <DocumentSummary document={sampleDocument} />
          <PdfViewerPlaceholder title={sampleDocument.title} />
        </div>
        <div className="lg:sticky lg:top-24 lg:col-span-2">
          <SigningForm successHref="/sign/demo/success" />
        </div>
      </div>
    </div>
  );
}
