import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  hashPassword,
  isValidBdMobile,
  normalizePhone,
  getSessionSecret,
  createCustomerSessionToken,
  customerCookieOptions,
} from "@/lib/customer-auth";

/** Register a customer account (phone + password). Upgrades a guest
 *  Customer row created by an earlier order with the same phone. */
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
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const phone = normalizePhone(typeof b.phone === "string" ? b.phone : "");
  const password = typeof b.password === "string" ? b.password : "";
  const confirmPassword =
    typeof b.confirmPassword === "string" ? b.confirmPassword : "";

  if (name.length < 2) {
    return NextResponse.json({ error: "আপনার নাম দিন।" }, { status: 400 });
  }
  if (!isValidBdMobile(phone)) {
    return NextResponse.json(
      { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।" },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
      { status: 400 }
    );
  }
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "দুটি পাসওয়ার্ড মিলছে না — আবার লিখুন।" },
      { status: 400 }
    );
  }

  try {
    const existing = await db.customer.findUnique({ where: { phone } });
    if (existing?.passwordHash) {
      return NextResponse.json(
        { error: "এই নম্বরে ইতিমধ্যে অ্যাকাউন্ট আছে — লগইন করুন।" },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const customer = existing
      ? await db.customer.update({
          where: { id: existing.id },
          data: { name, passwordHash },
        })
      : await db.customer.create({ data: { name, phone, passwordHash } });

    const secret = await getSessionSecret(db);
    const token = createCustomerSessionToken(customer.id, secret);
    const res = NextResponse.json({ ok: true, name: customer.name });
    res.cookies.set("onfire_customer", token, customerCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "অ্যাকাউন্ট তৈরি করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
