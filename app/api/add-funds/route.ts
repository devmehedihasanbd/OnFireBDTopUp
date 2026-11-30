import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-session";
import type { PaymentMethod } from "@prisma/client";

const METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET"];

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const amount = Number(b.amount);
  const paymentMethod = b.paymentMethod;
  const transactionId =
    typeof b.transactionId === "string" ? b.transactionId.trim() : "";

  if (!Number.isInteger(amount) || amount < 10) {
    return NextResponse.json(
      { error: "কমপক্ষে ৳১০ অ্যাড করতে হবে।" },
      { status: 400 }
    );
  }
  if (!isMethod(paymentMethod)) {
    return NextResponse.json({ error: "পেমেন্ট মাধ্যম বেছে নিন।" }, { status: 400 });
  }
  if (!transactionId) {
    return NextResponse.json(
      { error: "পেমেন্টের ট্রানজাকশন আইডি দিন।" },
      { status: 400 }
    );
  }
  if (!/^[A-Za-z0-9]{8,20}$/.test(transactionId)) {
    return NextResponse.json(
      { error: "সঠিক ট্রানজাকশন আইডি দিন (ইংরেজি অক্ষর ও সংখ্যা, ৮–২০ অক্ষর)।" },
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
  } catch {
    return NextResponse.json(
      { error: "অনুরোধ পাঠানো যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
