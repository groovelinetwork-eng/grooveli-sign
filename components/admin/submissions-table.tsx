"use client";

import { useState } from "react";
import { getSubmissionDownload } from "@/app/admin/actions";
import { Card, CardHeader } from "@/components/ui/card";
import { DownloadIcon } from "@/components/ui/icons";
import type { SubmissionSummary } from "@/lib/hr/submissions";
import { cn } from "@/lib/utils";

export type SubmissionRow = SubmissionSummary & { signedAtLabel: string };

function DownloadButton({ id, kind, label }: { id: string; kind: "signed" | "original"; label: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setBusy(true);
    setError(null);
    try {
      const result = await getSubmissionDownload(id, kind);
      if (result.ok) window.location.assign(result.url);
      else setError(result.error);
    } catch {
      setError("Couldn't open the file.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-60",
          kind === "signed" ? "bg-brand-50 text-brand-800 hover:bg-brand-100" : "text-zinc-600 hover:bg-zinc-100",
        )}
      >
        <DownloadIcon className="size-3.5" />
        {busy ? "Opening…" : label}
      </button>
      {error && (
        <span role="alert" className="mt-1 text-xs text-rose-700">
          {error}
        </span>
      )}
    </span>
  );
}

function Actions({ row }: { row: SubmissionRow }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Files for ${row.reference}`}>
      <DownloadButton id={row.id} kind="signed" label="Signed PDF" />
      <DownloadButton id={row.id} kind="original" label="Original" />
    </div>
  );
}

/** Submissions list: a table on larger screens, stacked cards on phones. */
export function SubmissionsTable({
  rows,
  title,
  description,
  emptyMessage,
  toolbar,
}: {
  rows: SubmissionRow[];
  title: string;
  description: string;
  emptyMessage: React.ReactNode;
  toolbar?: React.ReactNode;
}) {
  return (
    <Card aria-labelledby="submissions-title">
      <CardHeader titleId="submissions-title" title={title} description={description} action={toolbar} />

      {rows.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-zinc-500">{emptyMessage}</div>
      ) : (
        <>
          {/* Phones */}
          <ul className="divide-y divide-zinc-100 md:hidden">
            {rows.map((r) => (
              <li key={r.id} className="space-y-2 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium text-brand-950">{r.candidateName}</p>
                  <p className="shrink-0 font-mono text-[11px] text-zinc-500">{r.reference}</p>
                </div>
                <p className="truncate text-xs text-zinc-600" title={r.documentName}>
                  {r.documentName} · {r.pages} {r.pages === 1 ? "page" : "pages"}
                </p>
                <p className="text-xs text-zinc-500">Signed {r.signedAtLabel}</p>
                <Actions row={r} />
              </li>
            ))}
          </ul>

          {/* Tablets and desktops */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Signed submissions, newest first</caption>
              <thead>
                <tr className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
                  <th scope="col" className="px-6 py-3 font-medium">Candidate</th>
                  <th scope="col" className="px-4 py-3 font-medium">Document</th>
                  <th scope="col" className="px-4 py-3 font-medium">Signed</th>
                  <th scope="col" className="px-6 py-3 font-medium">Files</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top transition-colors hover:bg-brand-50/40">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-brand-950">{r.candidateName}</p>
                      <p className="whitespace-nowrap font-mono text-xs text-zinc-500">{r.reference}</p>
                    </td>
                    <td className="max-w-80 px-4 py-3.5">
                      <p className="truncate text-zinc-700" title={r.documentName}>
                        {r.documentName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {r.pages} {r.pages === 1 ? "page" : "pages"} + signature page
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-zinc-600">{r.signedAtLabel}</td>
                    <td className="px-6 py-3">
                      <Actions row={r} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
