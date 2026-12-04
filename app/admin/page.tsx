import Link from "next/link";
import { Suspense } from "react";
import { ActivityFeed } from "@/components/admin/activity-feed";
import { StatCard } from "@/components/admin/stat-card";
import { SubmissionsTable } from "@/components/admin/submissions-table";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertIcon, CheckCircleIcon, ClockIcon, DocumentIcon } from "@/components/ui/icons";
import { requireHr } from "@/lib/auth/hr";
import { getDashboardData } from "@/lib/hr/submissions";
import { formatLagos } from "@/lib/time";

export default function AdminOverviewPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent-600">Grooveli Network · HR</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-zinc-500">Signed documents submitted by candidates.</p>
        </div>
        <ButtonLink href="/sign" variant="secondary">
          Open candidate signing page
        </ButtonLink>
      </div>

      {/* Everything below reads the login, so it streams in behind this boundary. */}
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const hr = await requireHr();
  const { q } = await searchParams;

  let data;
  try {
    data = await getDashboardData(typeof q === "string" ? q : undefined);
  } catch (error) {
    console.error("Dashboard data failed", error);
    return (
      <Card role="alert" className="flex items-start gap-3 p-6 text-sm text-rose-800">
        <AlertIcon className="mt-0.5 size-5 shrink-0" />
        Submissions couldn&apos;t be loaded. Please refresh the page in a moment.
      </Card>
    );
  }

  const { stats, recent, results, query, limit } = data;
  const rows = results.map((r) => ({ ...r, signedAtLabel: formatLagos(r.signedAt) }));

  return (
    <>
      <p className="-mt-3 text-xs text-zinc-500">
        Signed in as <span className="font-medium text-zinc-700">{hr.email}</span>
      </p>

      <section aria-label="Overview statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total submissions" value={stats.total} hint="All signed documents" icon={DocumentIcon} tone="brand" />
        <StatCard label="Last 7 days" value={stats.last7Days} hint="Submitted this week" icon={CheckCircleIcon} tone="emerald" />
        <StatCard label="Today" value={stats.today} hint="Since midnight (Lagos)" icon={ClockIcon} tone="accent" />
        <StatCard
          label="Latest submission"
          value={stats.latestAt ? formatLagos(stats.latestAt, "short").split(",")[0] : "–"}
          hint={stats.latestAt ? formatLagos(stats.latestAt, "long") : "No submissions yet"}
          icon={ClockIcon}
          tone="amber"
        />
      </section>

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-3">
        <div className="min-w-0 2xl:col-span-2">
          <SubmissionsTable
            rows={rows}
            title={query ? `Results for "${query}"` : "Submissions"}
            description={
              query
                ? `${rows.length} matching ${rows.length === 1 ? "submission" : "submissions"}${rows.length === limit ? ` (first ${limit})` : ""}`
                : `Newest first${stats.total > limit ? `, showing the latest ${limit}` : ""}`
            }
            toolbar={<SearchForm query={query} />}
            emptyMessage={
              query ? (
                <>
                  No submissions match &ldquo;{query}&rdquo;.{" "}
                  <Link href="/admin" className="font-medium text-brand-700 underline underline-offset-2">
                    Clear search
                  </Link>
                </>
              ) : (
                "No signed documents yet. They'll appear here as soon as candidates submit them."
              )
            }
          />
        </div>
        <ActivityFeed
          items={recent.map((r) => ({
            id: r.id,
            name: r.candidateName,
            action: `signed ${r.documentName}`,
            timeLabel: formatLagos(r.signedAt),
          }))}
        />
      </div>
    </>
  );
}

function SearchForm({ query }: { query: string }) {
  return (
    <form action="/admin" role="search" className="flex w-full items-center gap-2 sm:w-auto">
      <label htmlFor="admin-search" className="sr-only">
        Search by name, reference or document
      </label>
      <input
        id="admin-search"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Name, reference or document"
        className="h-9 w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-brand-950 outline-none placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 sm:w-64"
      />
      <button
        type="submit"
        className="h-9 shrink-0 rounded-lg bg-brand-700 px-3 text-sm font-medium text-white hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        Search
      </button>
    </form>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading submissions">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[118px] animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
    </div>
  );
}
