import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { SampleCandidate } from "@/lib/sample-data";

function Initials({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const last = words[words.length - 1] ?? "";
  // "Sample Candidate 01" -> "01"; "Jane Doe" -> "JD"
  const initials = /^\d+$/.test(last)
    ? last.slice(-2)
    : (words[0][0] + (words.length > 1 ? last[0] : "")).toUpperCase();
  return (
    <span
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-100 to-accent-100 text-xs font-semibold text-brand-800"
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/** Candidate list: a table on larger screens, stacked cards on phones. */
export function CandidateTable({ candidates }: { candidates: SampleCandidate[] }) {
  return (
    <Card aria-labelledby="candidates-title">
      <CardHeader titleId="candidates-title" title="Candidates" description="Signing status for each undertaking sent" />

      {/* Phones */}
      <ul className="divide-y divide-zinc-100 md:hidden">
        {candidates.map((c) => (
          <li key={c.id} className="flex items-start gap-3 px-5 py-4">
            <Initials name={c.name} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-brand-950">{c.name}</p>
                <StatusBadge status={c.status} />
              </div>
              <p className="truncate text-xs text-zinc-500">{c.email}</p>
              <p className="mt-1 text-xs text-zinc-600">
                {c.document} · {c.sentLabel}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {/* Tablets and desktops */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Candidates and the status of their undertakings (sample data)</caption>
          <thead>
            <tr className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
              <th scope="col" className="px-6 py-3 font-medium">Candidate</th>
              <th scope="col" className="px-4 py-3 font-medium">Document</th>
              <th scope="col" className="px-4 py-3 font-medium">Sent</th>
              <th scope="col" className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {candidates.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-brand-50/40">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <Initials name={c.name} />
                    <div className="min-w-0">
                      <p className="font-medium text-brand-950">{c.name}</p>
                      <p className="text-xs text-zinc-500">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="text-zinc-700">{c.document}</p>
                  <p className="text-xs text-zinc-500">{c.role}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-zinc-600">{c.sentLabel}</td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={c.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
