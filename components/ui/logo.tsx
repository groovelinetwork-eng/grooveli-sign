import Image from "next/image";
import fullLogoDark from "@/public/brand/grooveli-logo-dark.png";
import markDark from "@/public/brand/grooveli-mark-dark.png";
import markLight from "@/public/brand/grooveli-mark-light.png";
import { cn } from "@/lib/utils";

/** The Grooveli cube. "light" is the white version for dark backgrounds. */
export function LogoMark({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Image
      src={tone === "dark" ? markDark : markLight}
      alt=""
      loading="eager"
      className={cn("h-8 w-auto shrink-0", className)}
    />
  );
}

/** Grooveli cube + "Grooveli Sign". Used in every header and the HR sidebar. */
export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} />
      <span className={cn("text-[1.05rem] font-semibold tracking-tight", tone === "dark" ? "text-brand-950" : "text-white")}>
        Grooveli <span className={tone === "dark" ? "text-brand-600" : "text-brand-200"}>Sign</span>
      </span>
    </span>
  );
}

/** The full Grooveli Network Technology Ltd logo (cube and wordmark), for light backgrounds. */
export function FullLogo({ className }: { className?: string }) {
  return (
    <Image
      src={fullLogoDark}
      alt="Grooveli Network Technology Ltd"
      loading="eager"
      className={cn("h-auto w-48", className)}
    />
  );
}
