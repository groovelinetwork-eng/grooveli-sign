import type { Metadata } from "next";
import { DocumentSummary } from "@/components/signing/document-summary";
import { SigningWorkspace } from "@/components/signing/signing-workspace";
import { SampleDataNotice } from "@/components/ui/sample-data-notice";
import { sampleTestTemplate } from "@/lib/pdf/templates";
import { sampleDocument } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Sign your undertaking (demo)",
};

export default function SignDemoPage() {
  return (
    <div className="space-y-6">
      <SampleDataNotice>
        This is a <strong className="font-semibold">demonstration</strong> using a generated test document. No
        information you enter is sent or saved. Test PDFs are created and downloaded on your device only.
      </SampleDataNotice>

      <SigningWorkspace
        template={sampleTestTemplate}
        successHref="/sign/demo/success"
        header={<DocumentSummary document={sampleDocument} />}
      />
    </div>
  );
}
