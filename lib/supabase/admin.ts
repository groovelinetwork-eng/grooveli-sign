import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Private storage bucket for original and signed PDFs. */
export const DOCUMENTS_BUCKET = "signing-documents";

let client: SupabaseClient | null = null;

/**
 * Supabase client with the SECRET key. Server only: it bypasses row-level
 * security, so it must never be imported into browser code (the
 * "server-only" import above makes the build fail if that happens).
 */
export function getAdminClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
  }
  client = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
