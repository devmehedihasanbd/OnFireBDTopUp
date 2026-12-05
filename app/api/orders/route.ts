import { NextResponse } from "next/server";
import { getDb, isUniqueViolation } from "@/lib/db";
import { getPackageBySlug } from "@/lib/packages";
import { newOrderNumber } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getSettings, hasAnyPaymentNumber, paymentActive, type PaymentMethodKey } from "@/lib/settings";
import { isValidBdMobile, normalizePhone } from "@/lib/customer-auth";
import { validatePromoCode, consumePromoUse, MIN_PAYABLE_TOTAL } from "@/lib/promos";
import { decrementWalletBalance } from "@/lib/wallet";
import { checkThrottle, getClientIp } from "@/lib/rate-limit";
import type { PaymentMethod, Prisma, PrismaClient } from "@prisma/client";

const METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET", "WALLET"];

/** bKash/Nagad/Rocket transaction IDs are uppercase alphanumeric. */
const TRX_ID_PATTERN = /^[A-Z0-9]{8,20}$/;

/** AI packs are delivered to an email address, not a UID. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FTO_ERROR =
  "এই UID দিয়ে First Time Offer আগেই নেওয়া হয়েছে — একটি UID দিয়ে এই অফারটি মাত্র একবার নেওয়া যাবে।";
const OUT_OF_STOCK_ERROR = "এই প্যাকটি এখন স্টক নেই — পরে আবার চেষ্টা করুন।";
const TRX_USED_ERROR = "এই ট্রানজাকশন আইডিটি ইতিমধ্যে ব্যবহার করা হয়েছে।";
const PROMO_USED_UP_ERROR = "এই কুপন কোডের ব্যবহারের সীমা শেষ হয়ে গেছে।";

function isMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && (METHODS as string[]).includes(v);
}

/** Map an in-transaction sentinel error (thrown to abort the order)
 *  to its Bengali message. Null when the error is not one of ours. */
function orderTxErrorMessage(e: unknown): string | null {
  if (!(e instanceof Error)) return null;
  if (e.message === "INSUFFICIENT") {
    return "ওয়ালেটে যথেষ্ট ব্যালেন্স নেই — অ্যাড মানি করে নিন।";
  }
  if (e.message === "OUT_OF_STOCK") return OUT_OF_STOCK_ERROR;
  if (e.message === "FTO_TAKEN") return FTO_ERROR;
  if (e.message === "PROMO_USED_UP") return PROMO_USED_UP_ERROR;
  if (e.message === "TRX_USED") return TRX_USED_ERROR;
  return null;
}

/** First-Time Offer: one UID = one use (non-cancelled OFFER orders).
 *  Runs INSIDE the order transaction; the partial unique index on
 *  playerUid (migration 0007) is the race backstop — if two
 *  concurrent requests both pass this check, the second insert
 *  fails with P2002 and the order is rejected. */
async function hasPriorFtoOrder(
  tx: Prisma.TransactionClient | PrismaClient,
  playerUid: string
): Promise<boolean> {
  const prior = await tx.topUpOrder.findFirst({
    where: {
      playerUid,
      status: { not: "CANCELLED" },
      package: { category: "OFFER" },
    },
    select: { id: true },
  });
  return !!prior;
}

/** Conditional stock decrement inside the transaction: only applies
 *  when enough stock remains. Returns false when the pack ran out. */
async function decrementStock(
  tx: Prisma.TransactionClient,
  packageId: string,
  quantity: number
): Promise<boolean> {
  const res = await tx.package.updateMany({
    where: { id: packageId, stock: { gte: quantity } },
    data: { stock: { decrement: quantity } },
  });
  return res.count === 1;
}

/** A TrxID already used for an order OR an Add-Funds credit with the
 *  same payment method cannot be reused. Checked inside the
 *  transaction; the unique indexes (migration 0007) are the backstop. */
async function isTrxIdUsed(
  tx: Prisma.TransactionClient | PrismaClient,
  transactionId: string,
  paymentMethod: PaymentMethod
): Promise<boolean> {
  const [inOrders, inTransactions] = await Promise.all([
    tx.topUpOrder.findFirst({
      where: { transactionId, paymentMethod },
      select: { id: true },
    }),
    tx.transaction.findFirst({
      where: { transactionId, paymentMethod },
      select: { id: true },
    }),
  ]);
  return !!(inOrders || inTransactions);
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

  // Order spam throttle: 20 submits per IP per 10 minutes.
  if (!(await checkThrottle(db, `orders:ip:${getClientIp(req)}`, 20, 10))) {
    return NextResponse.json(
      { error: "অনেকগুলো অর্ডার চেষ্টা করা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন।" },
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

  const packageSlug = typeof b.packageSlug === "string" ? b.packageSlug : "";
  // Quantity is NEVER silently coerced: NaN / 1.5 / "abc" are all
  // rejected with 400 instead of becoming 1.
  const quantity = Number(b.quantity);
  const playerUid = typeof b.playerUid === "string" ? b.playerUid.trim() : "";
  const deliveryEmail =
    typeof b.deliveryEmail === "string" ? b.deliveryEmail.trim() : "";
  const playerNickname =
    typeof b.playerNickname === "string" ? b.playerNickname.trim() : "";
  const phone = normalizePhone(typeof b.phone === "string" ? b.phone : "");
  // Forms send lowercase ("bkash" / "wallet"); the API accepts only
  // uppercase — normalise server-side, then keep the enum check.
  const paymentMethod = String(b.paymentMethod ?? "").toUpperCase();
  const transactionId =
    typeof b.transactionId === "string"
      ? b.transactionId.trim().toUpperCase()
      : "";
  const promoCodeRaw =
    typeof b.promoCode === "string" ? b.promoCode : "";

  if (!packageSlug) {
    return NextResponse.json({ error: "প্যাক বেছে নিন।" }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json(
      { error: "পরিমাণ ১ থেকে ১০-এর মধ্যে হতে হবে।" },
      { status: 400 }
    );
  }
  if (playerNickname.length > 50) {
    return NextResponse.json(
      { error: "ডাকনাম ৫০ অক্ষরের মধ্যে লিখুন।" },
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
  // Out-of-stock packs cannot be ordered (also enforced in the UI).
  // The quantity-vs-stock check here is the friendly early error;
  // the conditional decrement inside the transaction is authoritative.
  if (pack.stock <= 0 || quantity > pack.stock) {
    return NextResponse.json({ error: OUT_OF_STOCK_ERROR }, { status: 400 });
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

  const settings = await getSettings();
  // A payment method disabled in /admin/payments cannot be ordered.
  if (paymentMethod !== "WALLET") {
    const key = paymentMethod.toLowerCase() as PaymentMethodKey;
    if (!paymentActive(settings, key)) {
      return NextResponse.json(
        { error: "এই পেমেন্ট মাধ্যমটি এখন বন্ধ আছে — অন্য মাধ্যম বেছে নিন।" },
        { status: 400 }
      );
    }
  }

  // Transaction ID: only for instant (Send Money) payments, and
  // required once payment numbers are configured. Wallet payments
  // have no TrxID — the money is deducted from the balance instead.
  // Always format-checked when supplied (bKash/Nagad/Rocket IDs are
  // uppercase alphanumeric, 8–20 characters).
  if (paymentMethod !== "WALLET") {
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
  }

  // Coupon code: validated server-side (the form only previews it).
  const subtotal = pack.price * quantity;
  let discount = 0;
  let promoCode: string | undefined;
  if (promoCodeRaw.trim()) {
    const check = await validatePromoCode(db, promoCodeRaw, subtotal);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    discount = check.discount;
    promoCode = check.code;
  }
  const total = subtotal - discount;
  // A promo (or bad data) must never produce a free / negative order.
  if (total < MIN_PAYABLE_TOTAL) {
    return NextResponse.json(
      { error: "মোট কমপক্ষে ৳১ হতে হবে।" },
      { status: 400 }
    );
  }

  const isOffer = pack.category === "OFFER";

  try {
    const customer = await getCurrentCustomer();

    // --- Wallet payment: logged-in customers only. The server
    // re-checks the balance and deducts atomically: a conditional
    // WalletBalance decrement (aborts when the balance is too low),
    // a negative-amount COMPLETED Transaction row (transactionId =
    // the order number) plus the order itself (paymentMethod WALLET,
    // paymentStatus PAID — the money is already taken, so there is
    // nothing left to verify; the order itself still stays PENDING
    // until the owner delivers the diamonds/likes/AI access).
    // Stock, FTO and promo use are all enforced in the same
    // transaction as the payment (see the Neon caveat in
    // lib/wallet.ts — the single-statement conditional updates are
    // the real guarantee, the $transaction is defence in depth).
    if (paymentMethod === "WALLET") {
      if (!customer) {
        return NextResponse.json(
          { error: "ওয়ালেট থেকে পেমেন্ট করতে লগইন করুন।" },
          { status: 401 }
        );
      }
      const orderNumber = newOrderNumber();
      try {
        const order = await db.$transaction(async (tx) => {
          if (isOffer && playerUid && (await hasPriorFtoOrder(tx, playerUid))) {
            throw new Error("FTO_TAKEN");
          }
          if (!(await decrementStock(tx, pack.id, quantity))) {
            throw new Error("OUT_OF_STOCK");
          }
          if (promoCode && !(await consumePromoUse(tx, promoCode))) {
            throw new Error("PROMO_USED_UP");
          }
          if (!(await decrementWalletBalance(tx, customer.id, total))) {
            throw new Error("INSUFFICIENT");
          }
          await tx.transaction.create({
            data: {
              customerId: customer.id,
              amount: -total,
              paymentMethod: "WALLET",
              transactionId: orderNumber,
              status: "COMPLETED",
            },
          });
          return await tx.topUpOrder.create({
            data: {
              orderNumber,
              customerId: customer.id,
              packageId: pack.id,
              packageName: pack.name,
              price: total,
              quantity,
              playerUid: playerUid || null,
              deliveryEmail: deliveryEmail || null,
              playerNickname: playerNickname || null,
              paymentMethod: "WALLET",
              transactionId: null,
              status: "PENDING",
              paymentStatus: "PAID",
              promoCode: promoCode ?? null,
              discount,
              isOffer,
            },
          });
        });
        return NextResponse.json(
          { ok: true, orderNumber: order.orderNumber, id: order.id },
          { status: 201 }
        );
      } catch (e) {
        const message = orderTxErrorMessage(e);
        if (message) {
          return NextResponse.json({ error: message }, { status: 400 });
        }
        // P2002 here is the FTO partial unique index (a concurrent
        // FTO order for the same UID) — or, at ~2^-40 odds, an
        // order-number collision. Verify which before answering.
        if (isUniqueViolation(e)) {
          if (isOffer && playerUid && (await hasPriorFtoOrder(db, playerUid))) {
            return NextResponse.json({ error: FTO_ERROR }, { status: 400 });
          }
          throw e;
        }
        throw e;
      }
    }

    // --- Instant payment (bKash/Nagad/Rocket Send Money + TrxID).
    // Also wrapped in a transaction now (FTO check, stock decrement,
    // promo consume, TrxID reuse and order create all-or-nothing).
    //
    // Guest attach rule: a guest order is attached to an existing
    // account by phone ONLY when the request is authenticated, or
    // when the existing row is a guest-only row (no passwordHash —
    // claimable on registration). When the phone belongs to a
    // password-holding account and the buyer is not logged in, the
    // order stays unattached (customerId null) with guestPhone
    // recorded, so registering with that phone claims it later.
    try {
      const order = await db.$transaction(async (tx) => {
        if (isOffer && playerUid && (await hasPriorFtoOrder(tx, playerUid))) {
          throw new Error("FTO_TAKEN");
        }
        if (!(await decrementStock(tx, pack.id, quantity))) {
          throw new Error("OUT_OF_STOCK");
        }
        if (promoCode && !(await consumePromoUse(tx, promoCode))) {
          throw new Error("PROMO_USED_UP");
        }
        if (transactionId && (await isTrxIdUsed(tx, transactionId, paymentMethod))) {
          throw new Error("TRX_USED");
        }

        let customerId: string | undefined = customer?.id;
        // Guest (unauthenticated) order: phone is recorded on the
        // order so registration can claim it later.
        const guestPhone = customerId ? null : phone;
        if (!customerId) {
          const existing = await tx.customer.upsert({
            where: { phone },
            update: {},
            create: { name: "Guest", phone },
          });
          if (!existing.passwordHash) {
            // Guest-only row: attach, claimable on registration.
            customerId = existing.id;
          }
          // Password-holding account: do NOT attach — the order
          // stays unattached with guestPhone set (see above).
        }

        return await tx.topUpOrder.create({
          data: {
            orderNumber: newOrderNumber(),
            customerId: customerId ?? null,
            packageId: pack.id,
            packageName: pack.name,
            price: total,
            quantity,
            playerUid: playerUid || null,
            deliveryEmail: deliveryEmail || null,
            playerNickname: playerNickname || null,
            paymentMethod,
            transactionId: transactionId || null,
            status: "PENDING",
            paymentStatus: "PENDING",
            promoCode: promoCode ?? null,
            discount,
            isOffer,
            guestPhone,
          },
        });
      });

      return NextResponse.json(
        { ok: true, orderNumber: order.orderNumber, id: order.id },
        { status: 201 }
      );
    } catch (e) {
      const message = orderTxErrorMessage(e);
      if (message) {
        return NextResponse.json({ error: message }, { status: 400 });
      }
      if (isUniqueViolation(e)) {
        // P2002 is the FTO partial index, the TrxID unique index,
        // or (at ~2^-40 odds) an order-number collision — verify
        // which with fresh reads before answering, so a collision is
        // never misreported as a reused TrxID.
        if (
          transactionId &&
          (await isTrxIdUsed(db, transactionId, paymentMethod))
        ) {
          return NextResponse.json({ error: TRX_USED_ERROR }, { status: 400 });
        }
        if (isOffer && playerUid && (await hasPriorFtoOrder(db, playerUid))) {
          return NextResponse.json({ error: FTO_ERROR }, { status: 400 });
        }
        throw e;
      }
      throw e;
    }
  } catch {
    return NextResponse.json(
      { error: "অর্ডার তৈরি করা যায়নি — আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
