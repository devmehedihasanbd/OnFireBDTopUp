import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  verifyPassword,
  normalizePhone,
  getSessionSecret,
  createCustomerSessionToken,
  customerCookieOptions,
} from "@/lib/customer-auth";

/** Log a customer in (phone + password). */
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

  try {
    const customer = await db.customer.findUnique({ where: { phone } });
    if (!customer?.passwordHash || !verifyPassword(password, customer.passwordHash)) {
      return NextResponse.json(
        { error: "নম্বর বা পাসওয়ার্ড ভুল হয়েছে।" },
        { status: 401 }
      );
    }
    const secret = await getSessionSecret(db);
    const token = createCustomerSessionToken(customer.id, secret);
    const res = NextResponse.json({ ok: true, name: customer.name });
    res.cookies.set("onfire_customer", token, customerCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "লগইন করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
