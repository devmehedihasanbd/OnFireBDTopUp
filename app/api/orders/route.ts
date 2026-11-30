import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPackageBySlug } from "@/lib/packages";
import { newOrderNumber } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getSettings, hasAnyPaymentNumber } from "@/lib/settings";
import { isValidBdMobile, normalizePhone } from "@/lib/customer-auth";
import type { PaymentMethod } from "@prisma/client";

const METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET"];

/** bKash/Nagad/Rocket transaction IDs are uppercase alphanumeric. */
const TRX_ID_PATTERN = /^[A-Z0-9]{8,20}$/;

/** AI packs are delivered to an email address, not a UID. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && (METHODS as string[]).includes(v);
}

/** Create a top-up order (guest or logged-in customer). */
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

  const packageSlug = typeof b.packageSlug === "string" ? b.packageSlug : "";
  const quantityRaw = Number(b.quantity);
  const quantity = Number.isInteger(quantityRaw) ? quantityRaw : 1;
  const playerUid = typeof b.playerUid === "string" ? b.playerUid.trim() : "";
  const deliveryEmail =
    typeof b.deliveryEmail === "string" ? b.deliveryEmail.trim() : "";
  const playerNickname =
    typeof b.playerNickname === "string" ? b.playerNickname.trim() : "";
  const phone = normalizePhone(typeof b.phone === "string" ? b.phone : "");
  const paymentMethod = b.paymentMethod;
  const transactionId =
    typeof b.transactionId === "string"
      ? b.transactionId.trim().toUpperCase()
      : "";

  if (!packageSlug) {
    return NextResponse.json({ error: "প্যাক বেছে নিন।" }, { status: 400 });
  }
  if (quantity < 1 || quantity > 10) {
    return NextResponse.json(
      { error: "পরিমাণ ১ থেকে ১০-এর মধ্যে হতে হবে।" },
      { status: 400 }
    );
  }

  // The pack must be known before the identifier is checked: AI packs
  // take an email address, every other pack takes a Free Fire UID.
  const pack = await getPackageBySlug(packageSlug);
  if (!pack || !pack.active || pack.price <= 0) {
    return NextResponse.json(
      { error: "এই প্যাকটি এখন কেনা যাচ্ছে না।" },
      { status: 400 }
    );
  }
  if (pack.category === "AI") {
    if (!EMAIL_PATTERN.test(deliveryEmail)) {
      return NextResponse.json(
        { error: "সঠিক ইমেইল ঠিকানা দিন — অ্যাকসেস এই ইমেইলে পাঠানো হবে।" },
        { status: 400 }
      );
    }
  } else if (!/^\d{5,12}$/.test(playerUid)) {
    return NextResponse.json(
      { error: "সঠিক Free Fire UID দিন (শুধু সংখ্যা, ৫–১২ ডিজিট)।" },
      { status: 400 }
    );
  }
  if (!isValidBdMobile(phone)) {
    return NextResponse.json(
      { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।" },
      { status: 400 }
    );
  }
  if (!isMethod(paymentMethod)) {
    return NextResponse.json({ error: "পেমেন্ট মাধ্যম বেছে নিন।" }, { status: 400 });
  }

  // Transaction ID: required once payment numbers are configured, and
  // always format-checked when supplied (bKash/Nagad/Rocket IDs are
  // uppercase alphanumeric, 8–20 characters).
  const settings = await getSettings();
  if (hasAnyPaymentNumber(settings) && !transactionId) {
    return NextResponse.json(
      { error: "পেমেন্টের ট্রানজাকশন আইডি দিন।" },
      { status: 400 }
    );
  }
  if (transactionId && !TRX_ID_PATTERN.test(transactionId)) {
    return NextResponse.json(
      { error: "সঠিক ট্রানজাকশন আইডি দিন (ইংরেজি অক্ষর ও সংখ্যা, ৮–২০ অক্ষর)।" },
      { status: 400 }
    );
  }

  try {
    const customer = await getCurrentCustomer();

    // Guest order: keep a Customer row keyed by phone so the order can
    // be claimed later when the owner registers with the same phone.
    let customerId: string | undefined = customer?.id;
    if (!customerId) {
      const existing = await db.customer.findUnique({ where: { phone } });
      if (existing) {
        customerId = existing.id;
      } else {
        const created = await db.customer.create({
          data: { name: "Guest", phone },
        });
        customerId = created.id;
      }
    }

    const order = await db.topUpOrder.create({
      data: {
        orderNumber: newOrderNumber(),
        customerId,
        packageId: pack.id,
        packageName: pack.name,
        price: pack.price * quantity,
        quantity,
        playerUid: playerUid || null,
        deliveryEmail: deliveryEmail || null,
        playerNickname: playerNickname || null,
        paymentMethod,
        transactionId: transactionId || null,
        status: "PENDING",
        paymentStatus: "PENDING",
      },
    });

    return NextResponse.json(
      { ok: true, orderNumber: order.orderNumber, id: order.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "অর্ডার তৈরি করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
