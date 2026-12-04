/** Grooveli Network is based in Lagos: all dates shown to HR and on signature pages use Lagos time (WAT). */
export const TIME_ZONE = "Africa/Lagos";
export const TIME_ZONE_LABEL = "Lagos time, WAT";

export function formatLagos(value: string | Date, style: "short" | "long" | "seconds" = "short") {
  const options: Intl.DateTimeFormatOptions =
    style === "short"
      ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
      : style === "long"
        ? { dateStyle: "long", timeStyle: "short" }
        : { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" };
  return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...options }).format(new Date(value));
}

/** Midnight at the start of today in Lagos, as a UTC ISO timestamp. */
export function startOfLagosDay(now = new Date()) {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const offset = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, timeZoneName: "shortOffset" })
    .formatToParts(now)
    .find((p) => p.type === "timeZoneName")?.value; // e.g. "GMT+1"
  const hours = Number(offset?.replace("GMT", "") || 0);
  return new Date(Date.parse(`${date}T00:00:00Z`) - hours * 3600_000).toISOString();
}
