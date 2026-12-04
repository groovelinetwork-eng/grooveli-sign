import { createHash, timingSafeEqual } from "node:crypto";
import { applyRetention } from "@/lib/signing/cleanup";

/**
 * Daily retention run, called by Vercel Cron (see vercel.json).
 * Vercel sends "Authorization: Bearer <CRON_SECRET>"; anything else is refused.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  const hash = (s: string) => createHash("sha256").update(s).digest();
  if (!secret || secret.length < 32 || !timingSafeEqual(hash(given), hash(`Bearer ${secret}`))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const removed = await applyRetention();
    console.info("Daily retention run", removed);
    return Response.json({ ok: true, removed });
  } catch (error) {
    console.error("Daily retention run failed", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
