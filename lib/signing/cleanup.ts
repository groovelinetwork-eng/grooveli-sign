import "server-only";
import { after } from "next/server";
import { DOCUMENTS_BUCKET, getAdminClient } from "@/lib/supabase/admin";

/**
 * Retention periods. These match the privacy notice (app/privacy/page.tsx):
 * change both together.
 */
/** Unsubmitted uploads (and files from submissions that failed part-way) are removed after this long. */
export const ABANDONED_AFTER_HOURS = 24;
/** Signed documents and their records are deleted this long after signing. */
export const SIGNED_RETENTION_YEARS = 2;
/** Security records (request_log) are deleted after this many months. */
export const REQUEST_LOG_RETENTION_MONTHS = 24;

const MIN_GAP_MS = 10 * 60_000;
let lastRun = 0;

type Bucket = ReturnType<ReturnType<typeof getAdminClient>["storage"]["from"]>;

async function removeFiles(bucket: Bucket, paths: string[]) {
  let removed = 0;
  for (let i = 0; i < paths.length; i += 100) {
    const { data, error } = await bucket.remove(paths.slice(i, i + 100));
    if (error) throw error;
    removed += data?.length ?? 0;
  }
  return removed;
}

/** Applies all retention rules. Returns what was removed. */
export async function applyRetention() {
  const db = getAdminClient();
  const bucket = db.storage.from(DOCUMENTS_BUCKET);

  // 1. Abandoned uploads
  const { data: abandoned, error: abandonedError } = await db.rpc("abandoned_document_paths", {
    max_age: `${ABANDONED_AFTER_HOURS} hours`,
    max_rows: 500,
  });
  if (abandonedError) throw abandonedError;
  const abandonedFiles = await removeFiles(bucket, (abandoned ?? []) as string[]);

  // 2. Signed submissions past their retention period: files first, then the records.
  //    If deleting a record fails, the next run finds it again and finishes the job.
  const { data: expired, error: expiredError } = await db.rpc("expired_submissions", {
    max_age: `${SIGNED_RETENTION_YEARS} years`,
    max_rows: 200,
  });
  if (expiredError) throw expiredError;
  const expiredRows = (expired ?? []) as { id: string; original_path: string; signed_path: string }[];
  let expiredSubmissions = 0;
  if (expiredRows.length) {
    await removeFiles(bucket, expiredRows.flatMap((r) => [r.original_path, r.signed_path]));
    const { error, count } = await db
      .from("submissions")
      .delete({ count: "exact" })
      .in("id", expiredRows.map((r) => r.id));
    if (error) throw error;
    expiredSubmissions = count ?? 0;
  }

  // 3. Security records past their retention period
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - REQUEST_LOG_RETENTION_MONTHS);
  const { error: logError, count: logEntries } = await db
    .from("request_log")
    .delete({ count: "exact" })
    .lt("created_at", cutoff.toISOString());
  if (logError) throw logError;

  return { abandonedFiles, expiredSubmissions, logEntries: logEntries ?? 0 };
}

/**
 * Runs the retention rules in the background after the current response has been sent,
 * at most once every 10 minutes per server. Never affects the visitor's request.
 */
export function scheduleCleanup() {
  if (Date.now() - lastRun < MIN_GAP_MS) return;
  lastRun = Date.now();
  after(async () => {
    try {
      const result = await applyRetention();
      if (result.abandonedFiles || result.expiredSubmissions || result.logEntries) console.info("Clean-up removed", result);
    } catch (error) {
      console.error("Clean-up failed", error);
      lastRun = 0; // try again next time
    }
  });
}
