import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  verifyPassword,
  normalizePhone,
  getSessionSecret,
  createCustomerSessionToken,
  customerCookieOptions,
  CUSTOMER_SESSION_TTL_SECONDS,
  CUSTOMER_SESSION_TTL_SHORT_SECONDS,
  DUMMY_PASSWORD_HASH,
} from "@/lib/customer-auth";
import {
  getClientIp,
  isRateLimited,
  recordRateLimitAttempt,
} from "@/lib/rate-limit";

/**
 * Log a customer in (phone + password).
 *
 * Rate limiting: 5 failed attempts per IP or per phone within 15
 * minutes locks that key out (429). A failed attempt is recorded
 * against BOTH keys so one IP cannot hammer many phones and one
 * phone cannot be hammered from many IPs.
 *
 * Timing oracle: when no customer exists for the phone, or the row
 * has no passwordHash, login still runs verifyPassword() against a
 * fixed dummy hash — same PBKDF2 cost, same failure — so the
 * response time does not reveal whether the phone is registered.
 */
export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "ডাটাবেস এখনো সংযুক্ত হয়নি — পরে আবার চেষ্টা করুন।" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const phone = normalizePhone(typeof b.phone === "string" ? b.phone : "");
  const password = typeof b.password === "string" ? b.password : "";
  // "Remember me" (login form checkbox): checked keeps the 30-day
  // session; unchecked gets a 24-hour token and a browser-session
  // cookie (gone when the browser closes). Defaults to unchecked,
  // like the reference site.
  const remember = b.remember === true;

  const ipKey = `login:ip:${getClientIp(req)}`;
  const phoneKey = `login:phone:${phone || "unknown"}`;
  if (
    (await isRateLimited(db, ipKey, 5, 15)) ||
    (await isRateLimited(db, phoneKey, 5, 15))
  ) {
    return NextResponse.json(
      { error: "অনেকবার ভুল চেষ্টা করা হয়েছে — ১৫ মিনিট পর আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  try {
    const customer = await db.customer.findUnique({ where: { phone } });
    const ok = verifyPassword(
      password,
      customer?.passwordHash ?? DUMMY_PASSWORD_HASH
    );
    if (!customer?.passwordHash || !ok) {
      await recordRateLimitAttempt(db, ipKey);
      await recordRateLimitAttempt(db, phoneKey);
      return NextResponse.json(
        { error: "নম্বর বা পাসওয়ার্ড ভুল হয়েছে।" },
        { status: 401 }
      );
    }
    const secret = await getSessionSecret(db);
    const ttl = remember
      ? CUSTOMER_SESSION_TTL_SECONDS
      : CUSTOMER_SESSION_TTL_SHORT_SECONDS;
    const token = createCustomerSessionToken(customer.id, secret, ttl);
    const res = NextResponse.json({ ok: true, name: customer.name });
    res.cookies.set(
      "onfire_customer",
      token,
      customerCookieOptions(remember ? CUSTOMER_SESSION_TTL_SECONDS : null)
    );
    return res;
  } catch (err) {
    console.error("[auth/login] failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "লগইন করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
