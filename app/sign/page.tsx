import type { Metadata } from "next";
import Link from "next/link";
import { SignPortal } from "@/components/signing/sign-portal";
import { FullLogo } from "@/components/ui/logo";
import { SIGNED_RETENTION_YEARS } from "@/lib/signing/cleanup";

export const metadata: Metadata = {
  title: "Sign a document",
};

export default function SignPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-center pt-1 sm:pt-2">
        <FullLogo className="w-32 sm:w-40" />
      </div>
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
        <p className="mt-1">
          Signed documents are kept for {SIGNED_RETENTION_YEARS} years, then deleted. Read our{" "}
          <Link href="/privacy" target="_blank" className="font-medium text-brand-700 underline underline-offset-2">
            privacy notice
          </Link>{" "}
          to learn more, including your rights.
        </p>
      </section>
    </div>
  );
}
