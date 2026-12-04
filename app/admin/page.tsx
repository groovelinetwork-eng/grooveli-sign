import { ActivityFeed } from "@/components/admin/activity-feed";
import { CandidateTable } from "@/components/admin/candidate-table";
import { StatCard } from "@/components/admin/stat-card";
import { ButtonLink } from "@/components/ui/button";
import { ChartIcon, CheckCircleIcon, ClockIcon, DocumentIcon } from "@/components/ui/icons";
import { SampleDataNotice } from "@/components/ui/sample-data-notice";
import { getSampleStats, sampleActivity, sampleCandidates } from "@/lib/sample-data";

export default function AdminOverviewPage() {
  const stats = getSampleStats();

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent-600">Grooveli Network · HR</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-zinc-500">Track undertakings and candidate signatures at a glance.</p>
        </div>
        <ButtonLink href="/sign/demo" variant="secondary">
          Preview candidate signing page
        </ButtonLink>
      </div>

      <SampleDataNotice>
        You&apos;re viewing <strong className="font-semibold">sample data</strong>. These figures and candidates are
        placeholders for design purposes. They aren&apos;t real records.
      </SampleDataNotice>

      <section aria-label="Overview statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total undertakings" value={stats.total} hint="Sent to candidates" icon={DocumentIcon} tone="brand" />
        <StatCard label="Pending signatures" value={stats.pending} hint="Sent or opened, not yet signed" icon={ClockIcon} tone="amber" />
        <StatCard label="Completed submissions" value={stats.completed} hint="Signed and submitted" icon={CheckCircleIcon} tone="emerald" />
        <StatCard label="Completion rate" value={`${stats.completionRate}%`} hint="Completed ÷ total" icon={ChartIcon} tone="accent" />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CandidateTable candidates={sampleCandidates} />
        </div>
        <ActivityFeed items={sampleActivity} />
      </div>
    </div>
  );
}
