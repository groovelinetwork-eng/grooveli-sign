import { InfoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** A clear label that the content on screen is placeholder data, not real records. */
export function SampleDataNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-accent-200 bg-accent-50/70 px-4 py-3 text-sm text-accent-700",
        className,
      )}
    >
      <InfoIcon className="mt-0.5 size-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
