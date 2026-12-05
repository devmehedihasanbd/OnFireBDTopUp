import { NextResponse } from "next/server";
import {
  verifyAdminPassword,
  createAdminSessionToken,
  adminCookieOptions,
} from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import {
  getClientIp,
  isRateLimited,
  recordRateLimitAttempt,
} from "@/lib/rate-limit";

/**
 * Admin login: check ADMIN_PASSWORD, set the session cookie.
 *
 * Rate limiting: 5 failed attempts per IP within 15 minutes locks
 * the IP out (429). The admin panel is guarded by one shared
 * password, so per-IP lockout is the only key available. When the
 * database is not configured the limiter is skipped (there is no
 * attempt log to write to) — the password check itself still runs.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const password = (body as Record<string, unknown>).password;
  const db = getDb();
  const ipKey = `admin-login:ip:${getClientIp(req)}`;
  if (db && (await isRateLimited(db, ipKey, 5, 15))) {
    return NextResponse.json(
      { error: "অনেকবার ভুল চেষ্টা করা হয়েছে — ১৫ মিনিট পর আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }
  if (typeof password !== "string" || !verifyAdminPassword(password)) {
    if (db) await recordRateLimitAttempt(db, ipKey);
    return NextResponse.json({ error: "পাসওয়ার্ড ভুল হয়েছে।" }, { status: 401 });
  }
  const token = createAdminSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set("onfire_admin", token, adminCookieOptions());
  return res;
}
