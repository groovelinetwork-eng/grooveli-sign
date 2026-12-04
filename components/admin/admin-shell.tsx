"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import {
  CloseIcon,
  DashboardIcon,
  DocumentIcon,
  MenuIcon,
  SettingsIcon,
  TemplateIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { signOut } from "@/app/login/actions";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href?: string; // items without href are planned but not built yet
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const navItems: NavItem[] = [
  { label: "Overview", href: "/admin", icon: DashboardIcon },
  { label: "Undertakings", icon: DocumentIcon },
  { label: "Candidates", icon: UsersIcon },
  { label: "Templates", icon: TemplateIcon },
  { label: "Settings", icon: SettingsIcon },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex flex-1 flex-col px-3 py-4">
      <ul className="space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = href === pathname;
          const itemClass = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium";

          if (!href) {
            return (
              <li key={label}>
                <span className={cn(itemClass, "cursor-default text-brand-200/50")} aria-disabled="true">
                  <Icon className="size-[18px]" />
                  {label}
                  <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-brand-200/60">
                    Soon
                  </span>
                </span>
              </li>
            );
          }

          return (
            <li key={label}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  itemClass,
                  "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400",
                  active ? "bg-white/10 text-white" : "text-brand-100/80 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className={cn("size-[18px]", active && "text-accent-400")} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs font-medium text-white">Grooveli Network</p>
        <p className="mt-0.5 text-xs text-brand-200/70">HR workspace</p>
        <form action={signOut} className="mt-3">
          <button
            type="submit"
            className="w-full rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-brand-100 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-accent-400"
          >
            Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}

const sidebarSurface = "bg-linear-to-b from-brand-950 via-brand-950 to-[#1a1550]";

/** Admin page frame: fixed sidebar on desktop, slide-out menu on mobile. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="min-h-full">
      {/* Desktop sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden w-64 flex-col lg:flex", sidebarSurface)}>
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <Link href="/admin" className="rounded-md focus-visible:outline-2 focus-visible:outline-accent-400">
            <Logo tone="light" />
          </Link>
        </div>
        <SidebarNav />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" className="rounded-md focus-visible:outline-2 focus-visible:outline-brand-600">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="inline-flex size-10 items-center justify-center rounded-lg text-brand-900 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <MenuIcon className="size-6" />
          <span className="sr-only">Open menu</span>
        </button>
      </header>

      {/* Mobile slide-out menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-brand-950/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div className={cn("relative flex h-full w-72 max-w-[85%] flex-col shadow-2xl", sidebarSurface)}>
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <Logo tone="light" />
              <button
                type="button"
                autoFocus
                onClick={() => setMenuOpen(false)}
                className="inline-flex size-10 items-center justify-center rounded-lg text-brand-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent-400"
              >
                <CloseIcon className="size-5" />
                <span className="sr-only">Close menu</span>
              </button>
            </div>
            <SidebarNav onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <main id="main" className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
