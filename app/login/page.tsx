import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/app/login/login-form";
import { Card } from "@/components/ui/card";
import { FullLogo } from "@/components/ui/logo";

export const metadata: Metadata = {
  title: "HR sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--color-brand-100),transparent_55%)] px-4 py-12">
      <Link href="/" className="mb-8 rounded-md focus-visible:outline-2 focus-visible:outline-brand-600">
        <FullLogo className="w-40 sm:w-44" />
      </Link>
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-brand-950">HR sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">Grooveli Sign · for Grooveli Network HR staff.</p>
        <div className="mt-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </Card>
      <p className="mt-6 max-w-sm text-center text-xs text-zinc-500">
        Forgotten your password? Ask a Grooveli Sign administrator to reset it.
      </p>
    </div>
  );
}
