import type { CandidateStatus } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const config: Record<CandidateStatus, { label: string; className: string; dot: string }> = {
  signed: { label: "Signed", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" },
  viewed: { label: "Viewed", className: "bg-accent-50 text-accent-700 ring-accent-600/20", dot: "bg-accent-500" },
  pending: { label: "Awaiting signature", className: "bg-amber-50 text-amber-800 ring-amber-600/25", dot: "bg-amber-500" },
  expired: { label: "Expired", className: "bg-zinc-100 text-zinc-600 ring-zinc-500/20", dot: "bg-zinc-400" },
};

/** Status pill. Uses text as well as colour so it is readable for everyone. */
export function StatusBadge({ status, className }: { status: CandidateStatus; className?: string }) {
  const { label, className: tone, dot } = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        tone,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
      {label}
    </span>
  );
}

export const statusDotClass = (status: CandidateStatus) => config[status].dot;
