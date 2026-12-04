import { Card, CardHeader } from "@/components/ui/card";
import { statusDotClass } from "@/components/ui/status-badge";
import type { SampleActivity } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export function ActivityFeed({ items }: { items: SampleActivity[] }) {
  return (
    <Card aria-labelledby="activity-title">
      <CardHeader titleId="activity-title" title="Recent activity" description="Latest candidate actions" />
      <ol className="px-5 py-4 sm:px-6">
        {items.map((item, i) => (
          <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {i < items.length - 1 && (
              <span className="absolute left-[5px] top-4 h-full w-px bg-zinc-200" aria-hidden="true" />
            )}
            <span
              className={cn("relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-white", statusDotClass(item.status))}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm text-zinc-700">
                <span className="font-medium text-brand-950">{item.candidateName}</span> {item.action}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">{item.timeLabel}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
