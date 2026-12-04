import { ButtonLink } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,var(--color-brand-100),transparent_55%),radial-gradient(ellipse_at_bottom_right,var(--color-accent-50),transparent_50%)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo />
        <span className="text-sm text-zinc-500">by Grooveli Network</span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-8">
        <p className="rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-medium text-brand-700">
          For Grooveli Network candidates and HR
        </p>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-brand-950 sm:text-5xl">
          Candidate undertakings, <span className="bg-linear-to-r from-brand-700 to-accent-500 bg-clip-text text-transparent">signed with ease</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600">
          Candidates upload the document they&apos;ve been asked to sign, add a passport photograph and signature, and
          submit. HR can view and download every signed document in one place.
        </p>
        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href="/admin" size="lg">
            Open HR dashboard
            <ArrowRightIcon className="size-5" />
          </ButtonLink>
          <ButtonLink href="/sign" size="lg" variant="secondary">
            Sign a document
          </ButtonLink>
        </div>
      </main>

      <footer className="px-5 py-6 text-center text-xs text-zinc-500">Grooveli Sign · Grooveli Network</footer>
    </div>
  );
}
