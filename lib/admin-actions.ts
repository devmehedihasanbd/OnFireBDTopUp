/* ------------------------------------------------------------------ */
/*  Admin server actions.                                              */
/*                                                                     */
/*  Every action re-checks the admin session and revalidates the       */
/*  affected admin path. No action runs when the database is not       */
/*  configured — the admin panel needs DATABASE_URL to work.           */
/*  Every mutating action returns { ok, error } so the calling page   */
/*  can show the admin what happened instead of failing silently.     */
/* ------------------------------------------------------------------ */

"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-auth";
import { hashPassword, passwordPolicyError } from "@/lib/customer-auth";
import { decrementWalletBalance, incrementWalletBalance } from "@/lib/wallet";
import { isUniqueViolation } from "@/lib/db";
import type { OrderStatus, PaymentStatus, TransactionStatus, PackageCategory } from "@prisma/client";

/** Every mutating admin action returns this shape. Pages surface
 *  `error` (or a success note) via the shared AdminForm component. */
export type AdminActionState = {
  ok: boolean;
  error?: string;
  /** updateOrderStatus only: true when a wallet refund was issued. */
  refunded?: boolean;
};

/** Backwards-compatible name used by ResetCustomerPassword. */
export type ResetCustomerPasswordState = AdminActionState;

const DENIED: AdminActionState = { ok: false, error: "অনুমতি নেই — আবার লগইন করুন।" };
const NO_DB: AdminActionState = { ok: false, error: "ডাটাবেস সংযুক্ত নেই।" };

async function authed() {
  const denied = await requireAdminApi();
  if (denied) return false;
  return true;
}

/** Change an order's status (Pending → Completed / Cancelled).
 *
 *  Transition rule (server-side, the UI only hides buttons): only
 *  PENDING → COMPLETED and PENDING → CANCELLED are allowed.
 *  Cancelling restores the pack stock the order consumed at checkout
 *  and, for a WALLET/PAID order, refunds the money: a +price
 *  COMPLETED Transaction (transactionId REFUND-<orderNumber>) plus a
 *  WalletBalance increment, all in the same $transaction as the
 *  status update. Instant-pay cancels get NO auto-refund (the money
 *  was sent manually — the owner refunds it by hand when due). */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  if (status !== "COMPLETED" && status !== "CANCELLED") {
    return { ok: false, error: "অবৈধ স্ট্যাটাস পরিবর্তন।" };
  }
  try {
    const result = await db.$transaction(async (tx) => {
      const order = await tx.topUpOrder.findUnique({ where: { id: orderId } });
      if (!order) throw new Error("NOT_FOUND");
      if (order.status !== "PENDING") throw new Error("BAD_TRANSITION");
      const nextPaymentStatus =
        paymentStatus ?? (status === "COMPLETED" ? "PAID" : order.paymentStatus);
      await tx.topUpOrder.update({
        where: { id: orderId },
        data: { status, paymentStatus: nextPaymentStatus },
      });
      let refunded = false;
      if (status === "CANCELLED") {
        // Give the stock back (the order consumed it at checkout).
        // updateMany: no-throw when the pack row is gone.
        await tx.package.updateMany({
          where: { id: order.packageId },
          data: { stock: { increment: order.quantity } },
        });
        // Wallet-paid: the money left the wallet at order time, so
        // cancelling must return it. Instant-pay: no auto-refund.
        if (
          order.paymentMethod === "WALLET" &&
          order.paymentStatus === "PAID" &&
          order.customerId
        ) {
          await tx.transaction.create({
            data: {
              customerId: order.customerId,
              amount: order.price,
              paymentMethod: "WALLET",
              transactionId: `REFUND-${order.orderNumber}`,
              status: "COMPLETED",
            },
          });
          await incrementWalletBalance(tx, order.customerId, order.price);
          refunded = true;
        }
      }
      return { refunded };
    });
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    // Latest Orders on the homepage shows real completed orders.
    revalidatePath("/");
    return { ok: true, refunded: result.refunded };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return { ok: false, error: "অর্ডারটি পাওয়া যায়নি।" };
    }
    if (e instanceof Error && e.message === "BAD_TRANSITION") {
      return {
        ok: false,
        error: "এই অর্ডারের স্ট্যাটাস আর বদলানো যাবে না — শুধু অপেক্ষমাণ অর্ডার সম্পন্ন বা বাতিল করা যায়।",
      };
    }
    return { ok: false, error: "স্ট্যাটাস বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Confirm or reject a manual wallet top-up request.
 *  Keeps WalletBalance in sync with the COMPLETED ledger (see
 *  lib/wallet.ts): confirming adds the amount; un-confirming a
 *  completed credit takes it back — refused when the money has
 *  already been spent (the wallet no longer holds it). */
export async function updateTransactionStatus(
  transactionId: string,
  status: TransactionStatus,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  if (status !== "COMPLETED" && status !== "REJECTED") {
    return { ok: false, error: "অবৈধ স্ট্যাটাস পরিবর্তন।" };
  }
  try {
    await db.$transaction(async (tx) => {
      const row = await tx.transaction.findUnique({ where: { id: transactionId } });
      if (!row) throw new Error("NOT_FOUND");
      if (row.status === status) throw new Error("NO_CHANGE");
      if (status === "COMPLETED" && row.status !== "COMPLETED") {
        await incrementWalletBalance(tx, row.customerId, row.amount);
      } else if (row.status === "COMPLETED" && status !== "COMPLETED") {
        if (row.amount > 0) {
          const ok = await decrementWalletBalance(tx, row.customerId, row.amount);
          if (!ok) throw new Error("ALREADY_SPENT");
        } else {
          // Negative-amount COMPLETED row (a wallet payment): taking
          // it back returns the money to the wallet.
          await incrementWalletBalance(tx, row.customerId, -row.amount);
        }
      }
      await tx.transaction.update({ where: { id: transactionId }, data: { status } });
    });
    revalidatePath("/admin/payments");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return { ok: false, error: "অনুরোধটি পাওয়া যায়নি।" };
    }
    if (e instanceof Error && e.message === "NO_CHANGE") {
      return { ok: false, error: "এই অনুরোধটি ইতিমধ্যে এই স্ট্যাটাসে আছে।" };
    }
    if (e instanceof Error && e.message === "ALREADY_SPENT") {
      return { ok: false, error: "এই টাকা ইতিমধ্যে খরচ হয়ে গেছে — বাতিল করা যাবে না।" };
    }
    return { ok: false, error: "স্ট্যাটাস বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Save site settings (store name, logo, contact info, about).
 *
 *  Only keys actually present in the submitted FormData are upserted.
 *  The settings form has no hero_banner_* inputs — the old code
 *  upserted every key with "" when absent, which blanked the hero
 *  banner title/subtitle/image on every save. */
export async function saveSettings(
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const keys = [
    "store_name",
    "store_tagline",
    "domain",
    "logo_image",
    "hero_banner_image",
    "hero_banner_title",
    "hero_banner_subtitle",
    "notice_items",
    "contact_phone",
    "contact_email",
    "telegram_url",
    "facebook_url",
    "support_hours",
    "flash_sale_ends_at",
    "footer_about",
  ] as const;
  try {
    for (const key of keys) {
      if (!form.has(key)) continue;
      const value = String(form.get(key) ?? "");
      await db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "সেটিংস সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Save payment numbers + toggles (bKash / Nagad / Rocket). */
export async function savePaymentSettings(
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const entries: Record<string, string> = {
    payment_bkash_number: String(form.get("payment_bkash_number") ?? "").trim(),
    payment_nagad_number: String(form.get("payment_nagad_number") ?? "").trim(),
    payment_rocket_number: String(form.get("payment_rocket_number") ?? "").trim(),
    payment_bkash_active: form.get("payment_bkash_active") ? "true" : "false",
    payment_nagad_active: form.get("payment_nagad_active") ? "true" : "false",
    payment_rocket_active: form.get("payment_rocket_active") ? "true" : "false",
  };
  try {
    for (const [key, value] of Object.entries(entries)) {
      await db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    revalidatePath("/admin/payments");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "পেমেন্ট সেটিংস সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Create a homepage banner slide. */
export async function createBanner(
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "ব্যানারের শিরোনাম দিন।" };
  try {
    await db.banner.create({
      data: {
        image: String(form.get("image") ?? "").trim(),
        title,
        subtitle: String(form.get("subtitle") ?? "").trim() || null,
        link: String(form.get("link") ?? "").trim() || null,
        sortOrder: Number(form.get("sortOrder")) || 0,
        active: form.get("active") ? true : false,
      },
    });
    revalidatePath("/admin/banners");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "ব্যানার যোগ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Update a homepage banner slide. */
export async function updateBanner(
  id: string,
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "ব্যানারের শিরোনাম দিন।" };
  try {
    await db.banner.update({
      where: { id },
      data: {
        image: String(form.get("image") ?? "").trim(),
        title,
        subtitle: String(form.get("subtitle") ?? "").trim() || null,
        link: String(form.get("link") ?? "").trim() || null,
        sortOrder: Number(form.get("sortOrder")) || 0,
        active: form.get("active") ? true : false,
      },
    });
    revalidatePath("/admin/banners");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "ব্যানার সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Delete a homepage banner slide. */
export async function deleteBanner(
  id: string,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  try {
    await db.banner.delete({ where: { id } });
    revalidatePath("/admin/banners");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "ব্যানার মোছা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Create a new package. */
export async function createPackage(
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const price = Number(form.get("price"));
  const category = String(form.get("category") ?? "DIAMOND") as PackageCategory;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return { ok: false, error: "সঠিক স্লাগ দিন (ছোট হাতের অক্ষর, সংখ্যা ও -)।" };
  }
  if (!name || !Number.isInteger(price) || price < 0) {
    return { ok: false, error: "প্যাকের নাম ও সঠিক দাম দিন।" };
  }
  try {
    await db.package.create({
      data: {
        slug,
        name,
        description: String(form.get("description") ?? "").trim() || null,
        category,
        diamonds: Number(form.get("diamonds")) || null,
        price,
        oldPrice: Number(form.get("oldPrice")) || null,
        badge: String(form.get("badge") ?? "").trim() || null,
        stock: Math.max(0, Math.floor(Number(form.get("stock")) || 0)),
        bestDeal: form.get("bestDeal") ? true : false,
        sortOrder: Number(form.get("sortOrder")) || 0,
        active: form.get("active") ? true : false,
      },
    });
    revalidatePath("/admin/packages");
    revalidatePath("/");
    return { ok: true };
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, error: "এই স্লাগের প্যাক ইতিমধ্যে আছে — অন্য স্লাগ দিন।" };
    }
    return { ok: false, error: "প্যাক যোগ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Update an existing package. */
export async function updatePackage(
  id: string,
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const name = String(form.get("name") ?? "").trim();
  const price = Number(form.get("price"));
  if (!name || !Number.isInteger(price) || price < 0) {
    return { ok: false, error: "প্যাকের নাম ও সঠিক দাম দিন।" };
  }
  try {
    await db.package.update({
      where: { id },
      data: {
        name,
        description: String(form.get("description") ?? "").trim() || null,
        category: String(form.get("category") ?? "DIAMOND") as PackageCategory,
        diamonds: Number(form.get("diamonds")) || null,
        price,
        oldPrice: Number(form.get("oldPrice")) || null,
        badge: String(form.get("badge") ?? "").trim() || null,
        stock: Math.max(0, Math.floor(Number(form.get("stock")) || 0)),
        bestDeal: form.get("bestDeal") ? true : false,
        sortOrder: Number(form.get("sortOrder")) || 0,
        active: form.get("active") ? true : false,
      },
    });
    revalidatePath("/admin/packages");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "প্যাক সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Delete a package (orders keep their snapshots). */
export async function deletePackage(
  id: string,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  try {
    const used = await db.topUpOrder.count({ where: { packageId: id } });
    if (used > 0) {
      // Keep history intact: deactivate instead of deleting.
      await db.package.update({ where: { id }, data: { active: false } });
    } else {
      await db.package.delete({ where: { id } });
    }
    revalidatePath("/admin/packages");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "প্যাক মোছা যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Reset a customer's login password from the admin panel.
 *  The new password is hashed with the same PBKDF2 helper as
 *  registration; the plain password is never stored or logged.
 *  Policy: min 8 / max 128 characters (same as registration). */
export async function resetCustomerPassword(
  _prev: ResetCustomerPasswordState,
  form: FormData
): Promise<ResetCustomerPasswordState> {
  if (!(await authed())) {
    return { ok: false, error: "অনুমতি নেই — আবার লগইন করুন।" };
  }
  const db = getDb();
  if (!db) return { ok: false, error: "ডাটাবেস সংযুক্ত নেই।" };
  const customerId = String(form.get("customerId") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirmPassword") ?? "");
  if (!customerId) return { ok: false, error: "কাস্টমার পাওয়া যায়নি।" };
  const policyError = passwordPolicyError(password);
  if (policyError) return { ok: false, error: policyError };
  if (password !== confirm) {
    return { ok: false, error: "দুটি পাসওয়ার্ড মিলছে না — আবার লিখুন।" };
  }
  try {
    await db.customer.update({
      where: { id: customerId },
      data: { passwordHash: hashPassword(password) },
    });
    revalidatePath("/admin/customers");
    return { ok: true };
  } catch {
    return { ok: false, error: "পাসওয়ার্ড বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/* ------------------------------------------------------------------ */
/*  Promo (coupon) codes — created by the owner from /admin/promos.    */
/*  Nothing is hardcoded: a code works only after the owner adds it.   */
/* ------------------------------------------------------------------ */

/** Create a new promo code. */
export async function createPromo(
  _prev: AdminActionState,
  form: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  const code = String(form.get("code") ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "");
  const discountPercent = Math.floor(Number(form.get("discountPercent")) || 0);
  if (!code || discountPercent < 1 || discountPercent > 100) {
    return { ok: false, error: "সঠিক কোড ও ১–১০০% ছাড় দিন।" };
  }
  const maxUsesRaw = String(form.get("maxUses") ?? "").trim();
  const maxUses = maxUsesRaw === "" ? null : Math.floor(Number(maxUsesRaw));
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) {
    return { ok: false, error: "সর্বোচ্চ ব্যবহারের সংখ্যা ১ বা তার বেশি হতে হবে (খালি রাখলে সীমাহীন)।" };
  }
  const expiresRaw = String(form.get("expiresAt") ?? "").trim();
  try {
    await db.promo.create({
      data: {
        code,
        discountPercent,
        active: true,
        expiresAt: expiresRaw ? new Date(expiresRaw) : null,
        maxUses,
      },
    });
    revalidatePath("/admin/promos");
    return { ok: true };
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, error: "এই কোডটি ইতিমধ্যে আছে — অন্য কোড দিন।" };
    }
    return { ok: false, error: "কোড বানানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Turn a promo code on/off. */
export async function togglePromo(
  id: string,
  active: boolean,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  try {
    await db.promo.update({ where: { id }, data: { active } });
    revalidatePath("/admin/promos");
    return { ok: true };
  } catch {
    return { ok: false, error: "কোডের অবস্থা বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Delete a promo code (orders that used it keep their discount). */
export async function deletePromo(
  id: string,
  _prev?: AdminActionState,
  _formData?: FormData
): Promise<AdminActionState> {
  if (!(await authed())) return DENIED;
  const db = getDb();
  if (!db) return NO_DB;
  try {
    await db.promo.delete({ where: { id } });
    revalidatePath("/admin/promos");
    return { ok: true };
  } catch {
    return { ok: false, error: "কোড মোছা যায়নি — আবার চেষ্টা করুন।" };
  }
}
