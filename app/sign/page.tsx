import type { Metadata } from "next";
import { SignPortal } from "@/components/signing/sign-portal";

export const metadata: Metadata = {
  title: "Sign a document",
};

export default function SignPage() {
  return (
    <div className="space-y-6">
      <SignPortal />
      <section aria-labelledby="privacy-title" className="mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white/70 px-5 py-4 text-xs leading-5 text-zinc-600">
        <h2 id="privacy-title" className="font-semibold text-brand-950">
          How your information is used
        </h2>
        <p className="mt-1">
          Grooveli Network uses your document, name, passport photograph and signature only to record your acceptance of
          the document. They are stored securely and can only be viewed by authorised HR staff. A document you upload
          but don&apos;t submit is deleted automatically within a day.
        </p>
        <p className="mt-1 font-medium text-amber-800">
          [Placeholder: the full privacy notice, including how long records are kept and your rights, must be added
          before launch.]
        </p>
      </section>
    </div>
  );
}
