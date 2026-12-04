import { useId } from "react";
import { cn } from "@/lib/utils";

/** The Grooveli Sign mark: a signature stroke on a purple-to-blue tile. */
export function LogoMark({ className }: { className?: string }) {
  // Unique per logo: a shared id breaks when the first copy on the page is hidden.
  const gradientId = `gs-mark-${useId()}`;
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#46287f" />
          <stop offset="1" stopColor="#4f6ef7" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      <path
        d="M8 20c2.2-6.5 4.6-9.5 6.2-9 1.8.6-.8 7.4.6 7.8 1.3.4 2.6-3.6 4-3.4 1.2.2.6 2.8 1.8 2.9.9.1 1.7-.9 3.4-1.3"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8 24h16" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("text-[1.05rem] font-semibold tracking-tight", tone === "dark" ? "text-brand-950" : "text-white")}>
        Grooveli <span className={tone === "dark" ? "text-brand-600" : "text-brand-200"}>Sign</span>
      </span>
    </span>
  );
}
