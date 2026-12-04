import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createUserClient } from "@/lib/supabase/server";

export type HrUser = { userId: string; email: string };

/**
 * The single place that decides whether the current visitor is HR.
 * Verifies the login token, then checks the HR list in the database.
 * Redirects to /login otherwise. Cached for the length of one request.
 */
export const requireHr = cache(async (): Promise<HrUser> => {
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: member } = await supabase.from("hr_users").select("user_id, email").eq("user_id", userId).maybeSingle();
  if (!member) redirect("/login?error=no-access");

  return { userId: member.user_id, email: member.email };
});
