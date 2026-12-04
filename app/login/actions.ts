"use server";

import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server";

export type SignInState = { error?: string; email?: string };

/** Signs an HR user in. Non-HR accounts are signed straight back out. */
export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
    return { error: "Enter your email address and password.", email };
  }

  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.status === 429) return { error: "Too many sign-in attempts. Please wait a few minutes and try again.", email };
    // Same message whether the email or the password is wrong, so accounts can't be guessed.
    return { error: "That email and password combination isn't right.", email };
  }

  const { data: member } = await supabase.from("hr_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!member) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have access to the HR dashboard.", email };
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  redirect("/login?signed-out=1");
}
