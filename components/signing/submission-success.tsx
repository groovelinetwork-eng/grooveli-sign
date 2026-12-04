import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckIcon, DownloadIcon } from "@/components/ui/icons";

type Props = {
  reference: string;
  signedAt: string;
  documentName: string;
  downloadUrl: string;
  downloadName: string;
  onStartAgain: () => void;
};

/** Confirmation shown after a real, saved submission. */
export function SubmissionSuccess({ reference, signedAt, documentName, downloadUrl, downloadName, onStartAgain }: Props) {
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" }).format(new Date(signedAt));

  return (
    <div className="mx-auto max-w-xl py-2 sm:py-8">
      <Card className="overflow-hidden text-center">
        <div className="bg-linear-to-br from-brand-800 via-brand-700 to-accent-600 px-6 py-10 text-white">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
            <CheckIcon className="size-8" />
          </span>
          <h1 tabIndex={-1} id="success-title" className="mt-5 text-2xl font-semibold tracking-tight outline-none sm:text-3xl">
            Your signed document has been submitted
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-brand-100">
            <span className="break-all">{documentName}</span> was signed on {when}.
          </p>
        </div>

        <div className="px-6 py-7 sm:px-8">
          <div className="rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Your reference</p>
            <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-brand-900">{reference}</p>
            <p className="mt-1 text-xs text-zinc-500">Keep this in case you need to contact HR.</p>
          </div>

          <a
            href={downloadUrl}
            download={downloadName}
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 text-base font-medium text-white shadow-sm hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <DownloadIcon className="size-5" />
            Download your signed copy
          </a>
          <p className="mt-2 text-xs text-zinc-500">This download link works for 15 minutes.</p>

          <div className="mt-7 border-t border-zinc-100 pt-6">
            <Button variant="secondary" onClick={onStartAgain}>
              Sign another document
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
