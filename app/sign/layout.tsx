import type { Metadata } from "next";
import { ShieldIcon } from "@/components/ui/icons";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Shared frame for candidate-facing signing pages. */
export default function SignLayout({ children }: LayoutProps<"/sign">) {
  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,var(--color-brand-50),transparent_45%)]">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
            <ShieldIcon className="size-4" />
            <span className="hidden sm:inline">Secure signing for</span> Grooveli Network
          </span>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-zinc-200/80 px-4 py-6 text-center text-xs text-zinc-500">
        Grooveli Sign · a Grooveli Network service. Need help? Contact the HR team who sent you this link. ·{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-brand-700">
          Privacy notice
        </Link>
      </footer>
    </div>
  );
}
