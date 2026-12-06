import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  hashPassword,
  isValidBdMobile,
  normalizePhone,
  getSessionSecret,
  createCustomerSessionToken,
  customerCookieOptions,
  passwordPolicyError,
} from "@/lib/customer-auth";

/**
 * Register a customer account (phone + password). Upgrades a guest
 * Customer row created by an earlier order with the same phone.
 *
 * Enumeration defence: the response is the same generic success
 * shape whether the phone is new or already registered — no 409,
 * no "already exists" signal. When the phone already has a
 * password-holding account, NO session cookie is set (the caller is
 * not that account's owner); the form shows a generic message and
 * sends the user to log in instead. See components/AuthForm.tsx.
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
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const phone = normalizePhone(typeof b.phone === "string" ? b.phone : "");
  const password = typeof b.password === "string" ? b.password : "";
  const confirmPassword =
    typeof b.confirmPassword === "string" ? b.confirmPassword : "";

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { error: "আপনার নাম দিন (সর্বোচ্চ ১০০ অক্ষর)।" },
      { status: 400 }
    );
  }
  if (!isValidBdMobile(phone)) {
    return NextResponse.json(
      { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।" },
      { status: 400 }
    );
  }
  const policyError = passwordPolicyError(password);
  if (policyError) {
    return NextResponse.json({ error: policyError }, { status: 400 });
  }
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "দুটি পাসওয়ার্ড মিলছে না — আবার লিখুন।" },
      { status: 400 }
    );
  }

  try {
    // Resolve the session secret BEFORE creating/updating the
    // customer: a secret failure here leaves no half-created
    // account behind, so a retry does not hit the
    // already-registered branch with no cookie.
    const secret = await getSessionSecret(db);

    const existing = await db.customer.findUnique({ where: { phone } });
    if (existing?.passwordHash) {
      // Already registered: same 200 + { ok: true } as a fresh
      // registration, but deliberately NO session cookie — this
      // caller has not proven they own the account.
      return NextResponse.json({ ok: true });
    }

    const passwordHash = hashPassword(password);
    const customer = existing
      ? await db.customer.update({
          where: { id: existing.id },
          data: { name, passwordHash },
        })
      : await db.customer.create({ data: { name, phone, passwordHash } });

    // Claim guest orders placed without login for this phone
    // (unattached orders recorded with guestPhone — see the orders
    // route). Orders already attached to the guest row carry over
    // automatically because the row itself was upgraded above.
    await db.topUpOrder.updateMany({
      where: { customerId: null, guestPhone: phone },
      data: { customerId: customer.id },
    });

    const token = createCustomerSessionToken(customer.id, secret);
    const res = NextResponse.json({ ok: true });
    res.cookies.set("onfire_customer", token, customerCookieOptions());
    return res;
  } catch (err) {
    console.error("[auth/register] failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "অ্যাকাউন্ট তৈরি করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
