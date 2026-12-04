import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only the HR area and login page. Candidate pages don't use logins.
  matcher: ["/admin/:path*", "/login"],
};
