"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { AlertIcon, CheckCircleIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const inputClass =
  "block h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-base text-brand-950 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 sm:text-sm";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});

  const notice = state.error
    ? { tone: "error" as const, text: state.error }
    : params.get("error") === "no-access"
      ? { tone: "error" as const, text: "This account doesn't have access to the HR dashboard." }
      : params.get("signed-out")
        ? { tone: "info" as const, text: "You've been signed out." }
        : null;

  return (
    <form action={action} className="space-y-5" noValidate>
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm",
            notice.tone === "error" ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800",
          )}
        >
          {notice.tone === "error" ? <AlertIcon className="mt-0.5 size-4 shrink-0" /> : <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />}
          {notice.text}
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-brand-950">
          Email address
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-brand-950">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
