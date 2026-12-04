import "server-only";
import { after } from "next/server";
import { DOCUMENTS_BUCKET, getAdminClient } from "@/lib/supabase/admin";

/** Unsubmitted uploads (and files from submissions that failed part-way) are removed after this long. */
export const ABANDONED_AFTER_HOURS = 24;
const MIN_GAP_MS = 10 * 60_000;

let lastRun = 0;

/** Deletes abandoned uploads. Never touches signed submissions or the request log. Returns how many files were removed. */
export async function cleanUpAbandonedUploads() {
  const db = getAdminClient();
  const { data: paths, error } = await db.rpc("abandoned_document_paths", {
    max_age: `${ABANDONED_AFTER_HOURS} hours`,
    max_rows: 500,
  });
  if (error) throw error;

  let files = 0;
  const list = (paths ?? []) as string[];
  for (let i = 0; i < list.length; i += 100) {
    const { data: removed, error: removeError } = await db.storage.from(DOCUMENTS_BUCKET).remove(list.slice(i, i + 100));
    if (removeError) throw removeError;
    files += removed?.length ?? 0;
  }

  return { files };
}

/**
 * Runs the clean-up in the background after the current response has been sent,
 * at most once every 10 minutes per server. Never affects the visitor's request.
 */
export function scheduleCleanup() {
  if (Date.now() - lastRun < MIN_GAP_MS) return;
  lastRun = Date.now();
  after(async () => {
    try {
      const result = await cleanUpAbandonedUploads();
      if (result.files) console.info("Clean-up removed", result);
    } catch (error) {
      console.error("Clean-up failed", error);
      lastRun = 0; // try again next time
    }
  });
}
