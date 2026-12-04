import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckIcon, InfoIcon } from "@/components/ui/icons";
import { sampleDocument } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Submission complete (demo)",
};

const nextSteps = [
  "The HR team at Grooveli Network will review your submission.",
  "You'll receive a copy of your signed undertaking by email.",
  "Keep your reference number in case you need to contact HR.",
];

export default function SignDemoSuccessPage() {
  return (
    <div className="mx-auto max-w-xl py-4 sm:py-10">
      <Card className="overflow-hidden text-center">
        <div className="bg-linear-to-br from-brand-800 via-brand-700 to-accent-600 px-6 py-10 text-white">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
            <CheckIcon className="size-8" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">Thank you, you&apos;re all done</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-brand-100">
            You&apos;ve completed every step for the {sampleDocument.title}.
          </p>
        </div>

        <div className="px-6 py-7 sm:px-8">
          <div className="rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Submission reference</p>
            <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-brand-900">GS-DEMO-XXXX-XXXX</p>
            <p className="mt-1 text-xs text-zinc-500">Placeholder. A real reference will be issued once submissions are live.</p>
          </div>

          <div className="mt-7 text-left">
            <h2 className="text-sm font-semibold text-brand-950">What happens next</h2>
            <ol className="mt-3 space-y-3">
              {nextSteps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-zinc-600">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div role="note" className="mt-7 flex items-start gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-left text-sm text-amber-800">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            <p>
              <strong className="font-semibold">Demo only.</strong> Nothing was sent or saved. This page shows what candidates
              will see once signing goes live.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href="/sign/demo" variant="secondary">
              Back to the signing demo
            </ButtonLink>
            <ButtonLink href="/">Go to home page</ButtonLink>
          </div>
        </div>
      </Card>
    </div>
  );
}
