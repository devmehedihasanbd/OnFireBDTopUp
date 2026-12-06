import { NextResponse } from "next/server";
import { getDb, isUniqueViolation } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getSettings, paymentActive, type PaymentMethodKey } from "@/lib/settings";
import { checkThrottle } from "@/lib/rate-limit";
import type { PaymentMethod } from "@prisma/client";

const METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET"];

/** Add Funds: sane upper bound (a huge amount otherwise throws a
 *  Prisma Int-overflow 500 at best). */
const MAX_ADD_FUNDS = 100000;

function isMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && (METHODS as string[]).includes(v);
}

/** Submit a manual wallet top-up request (logged-in customers only). */
export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "ডাটাবেস এখনো সংযুক্ত হয়নি — পরে আবার চেষ্টা করুন।" },
      { status: 503 }
    );
  }
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ error: "অ্যাড ফান্ড করতে লগইন করুন।" }, { status: 401 });
  }

  // Throttle per account (10 submissions / 10 min) — the endpoint is
  // login-gated, so the account is the abuse unit; mirrors the orders
  // route's checkThrottle usage. Fails open on DB error (see lib/rate-limit.ts).
  if (!(await checkThrottle(db, `add-funds:customer:${customer.id}`, 10, 10))) {
    return NextResponse.json(
      { error: "অনেকবার চেষ্টা করা হয়েছে — ১০ মিনিট পরে আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const amount = Number(b.amount);
  // Forms send lowercase ("bkash"); normalise server-side, then
  // keep the enum check — same fix as the orders route.
  const paymentMethod = String(b.paymentMethod ?? "").toUpperCase();
  // TrxIDs are stored uppercased everywhere so duplicate detection
  // cannot miss a case variant (orders upper-case, add-funds did not).
  const transactionId =
    typeof b.transactionId === "string"
      ? b.transactionId.trim().toUpperCase()
      : "";

  if (!Number.isInteger(amount) || amount < 10) {
    return NextResponse.json(
      { error: "কমপক্ষে ৳১০ অ্যাড করতে হবে।" },
      { status: 400 }
    );
  }
  if (amount > MAX_ADD_FUNDS) {
    return NextResponse.json(
      { error: "একবারে সর্বোচ্চ ৳১,০০,০০০ অ্যাড করা যাবে।" },
      { status: 400 }
    );
  }
  if (!isMethod(paymentMethod)) {
    return NextResponse.json({ error: "পেমেন্ট মাধ্যম বেছে নিন।" }, { status: 400 });
  }
  // A payment method disabled in /admin/payments cannot be used.
  const settings = await getSettings();
  const key = paymentMethod.toLowerCase() as PaymentMethodKey;
  if (!paymentActive(settings, key)) {
    return NextResponse.json(
      { error: "এই পেমেন্ট মাধ্যমটি এখন বন্ধ আছে — অন্য মাধ্যম বেছে নিন।" },
      { status: 400 }
    );
  }
  if (!transactionId) {
    return NextResponse.json(
      { error: "পেমেন্টের ট্রানজাকশন আইডি দিন।" },
      { status: 400 }
    );
  }
  if (!/^[A-Z0-9]{8,20}$/.test(transactionId)) {
    return NextResponse.json(
      { error: "সঠিক ট্রানজাকশন আইডি দিন (ইংরেজি অক্ষর ও সংখ্যা, ৮–২০ অক্ষর)।" },
      { status: 400 }
    );
  }

  // A TrxID already used for an order or another Add-Funds credit
  // with the same payment method cannot credit the wallet again.
  // The unique indexes (migration 0007) are the race backstop.
  const [inOrders, inTransactions] = await Promise.all([
    db.topUpOrder.findFirst({
      where: { transactionId, paymentMethod },
      select: { id: true },
    }),
    db.transaction.findFirst({
      where: { transactionId, paymentMethod },
      select: { id: true },
    }),
  ]);
  if (inOrders || inTransactions) {
    return NextResponse.json(
      { error: "এই ট্রানজাকশন আইডিটি ইতিমধ্যে ব্যবহার করা হয়েছে।" },
      { status: 400 }
    );
  }

  try {
    const tx = await db.transaction.create({
      data: {
        customerId: customer.id,
        amount,
        paymentMethod,
        transactionId,
        status: "PENDING",
      },
    });
    return NextResponse.json({ ok: true, id: tx.id }, { status: 201 });
  } catch (e) {
    if (isUniqueViolation(e)) {
      return NextResponse.json(
        { error: "এই ট্রানজাকশন আইডিটি ইতিমধ্যে ব্যবহার করা হয়েছে।" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "অনুরোধ পাঠানো যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
