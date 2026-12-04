import "server-only";
import { requireHr } from "@/lib/auth/hr";
import { scheduleCleanup } from "@/lib/signing/cleanup";
import { createUserClient } from "@/lib/supabase/server";
import { startOfLagosDay } from "@/lib/time";

/** What the dashboard is allowed to see about a submission (no IP hash or user agent). */
export type SubmissionSummary = {
  id: string;
  reference: string;
  candidateName: string;
  documentName: string;
  pages: number;
  signedAt: string;
};

export type DashboardData = {
  stats: { total: number; last7Days: number; today: number; latestAt: string | null };
  recent: SubmissionSummary[];
  results: SubmissionSummary[];
  query: string;
  limit: number;
};

const LIST_LIMIT = 50;
const COLUMNS = "id, reference, candidate_name, document_name, document_pages, signed_at";

type Row = {
  id: string;
  reference: string;
  candidate_name: string;
  document_name: string;
  document_pages: number;
  signed_at: string;
};

const toSummary = (r: Row): SubmissionSummary => ({
  id: r.id,
  reference: r.reference,
  candidateName: r.candidate_name,
  documentName: r.document_name,
  pages: r.document_pages,
  signedAt: r.signed_at,
});

/** Removes characters with special meaning in search filters. */
export function cleanQuery(raw: string | undefined) {
  return (raw ?? "").replace(/[,()*%\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export async function getDashboardData(rawQuery?: string): Promise<DashboardData> {
  await requireHr();
  scheduleCleanup();
  const db = await createUserClient(); // row-level security limits this to HR users
  const query = cleanQuery(rawQuery);
  const since7 = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();

  const count = (from?: string) => {
    let q = db.from("submissions").select("id", { count: "exact", head: true });
    if (from) q = q.gte("signed_at", from);
    return q;
  };

  let list = db.from("submissions").select(COLUMNS).order("signed_at", { ascending: false }).limit(LIST_LIMIT);
  if (query) {
    const like = `%${query}%`;
    list = list.or(`candidate_name.ilike.${like},reference.ilike.${like},document_name.ilike.${like}`);
  }

  const [total, last7, today, recent, results] = await Promise.all([
    count(),
    count(since7),
    count(startOfLagosDay()),
    db.from("submissions").select(COLUMNS).order("signed_at", { ascending: false }).limit(6),
    list,
  ]);
  for (const r of [total, last7, today, recent, results]) if (r.error) throw r.error;

  const recentRows = (recent.data ?? []) as Row[];
  return {
    stats: {
      total: total.count ?? 0,
      last7Days: last7.count ?? 0,
      today: today.count ?? 0,
      latestAt: recentRows[0]?.signed_at ?? null,
    },
    recent: recentRows.map(toSummary),
    results: ((results.data ?? []) as Row[]).map(toSummary),
    query,
    limit: LIST_LIMIT,
  };
}
