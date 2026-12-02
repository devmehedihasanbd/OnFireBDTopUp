/* ------------------------------------------------------------------ */
/*  Admin server actions.                                              */
/*                                                                     */
/*  Every action re-checks the admin session and revalidates the       */
/*  affected admin path. No action runs when the database is not       */
/*  configured — the admin panel needs DATABASE_URL to work.           */
/* ------------------------------------------------------------------ */

"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-auth";
import { hashPassword } from "@/lib/customer-auth";
import type { OrderStatus, PaymentStatus, TransactionStatus, PackageCategory } from "@prisma/client";

function noDb() {
  return;
}

async function authed() {
  const denied = await requireAdminApi();
  if (denied) return false;
  return true;
}

/** Change an order's status (Pending → Completed / Cancelled). */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  try {
    await db.topUpOrder.update({
      where: { id: orderId },
      data: {
        status,
        ...(paymentStatus ? { paymentStatus } : {}),
      },
    });
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return;
  } catch {
    return;
  }
}

/** Confirm or reject a manual wallet top-up request. */
export async function updateTransactionStatus(
  transactionId: string,
  status: TransactionStatus
) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  try {
    await db.transaction.update({ where: { id: transactionId }, data: { status } });
    revalidatePath("/admin/payments");
    revalidatePath("/admin");
    return;
  } catch {
    return;
  }
}

/** Save site settings (store name, logo, contact info, about). */
export async function saveSettings(form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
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
      const value = String(form.get(key) ?? "");
      await db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return;
  } catch {
    return;
  }
}

/** Save payment numbers + toggles (bKash / Nagad / Rocket). */
export async function savePaymentSettings(form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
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
    return;
  } catch {
    return;
  }
}

/** Create a homepage banner slide. */
export async function createBanner(form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  const title = String(form.get("title") ?? "").trim();
  if (!title) return;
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
    return;
  } catch {
    return;
  }
}

/** Update a homepage banner slide. */
export async function updateBanner(id: string, form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  const title = String(form.get("title") ?? "").trim();
  if (!title) return;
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
    return;
  } catch {
    return;
  }
}

/** Delete a homepage banner slide. */
export async function deleteBanner(id: string) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  try {
    await db.banner.delete({ where: { id } });
    revalidatePath("/admin/banners");
    revalidatePath("/");
    return;
  } catch {
    return;
  }
}

/** Create a new package. */
export async function createPackage(form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const price = Number(form.get("price"));
  const category = String(form.get("category") ?? "DIAMOND") as PackageCategory;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return;
  }
  if (!name || !Number.isInteger(price) || price < 0) {
    return;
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
    return;
  } catch {
    return;
  }
}

/** Update an existing package. */
export async function updatePackage(id: string, form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  const name = String(form.get("name") ?? "").trim();
  const price = Number(form.get("price"));
  if (!name || !Number.isInteger(price) || price < 0) {
    return;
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
    return;
  } catch {
    return;
  }
}

/** Delete a package (orders keep their snapshots). */
export async function deletePackage(id: string) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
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
    return;
  } catch {
    return;
  }
}

export type ResetCustomerPasswordState = { ok: boolean; error?: string };

/** Reset a customer's login password from the admin panel.
 *  The new password is hashed with the same PBKDF2 helper as
 *  registration; the plain password is never stored or logged. */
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
  if (password.length < 6) {
    return { ok: false, error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }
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
export async function createPromo(form: FormData) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  const code = String(form.get("code") ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "");
  const discountPercent = Math.floor(Number(form.get("discountPercent")) || 0);
  if (!code || discountPercent < 1 || discountPercent > 100) return;
  const expiresRaw = String(form.get("expiresAt") ?? "").trim();
  try {
    await db.promo.create({
      data: {
        code,
        discountPercent,
        active: true,
        expiresAt: expiresRaw ? new Date(expiresRaw) : null,
      },
    });
    revalidatePath("/admin/promos");
    return;
  } catch {
    return;
  }
}

/** Turn a promo code on/off. */
export async function togglePromo(id: string, active: boolean) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  try {
    await db.promo.update({ where: { id }, data: { active } });
    revalidatePath("/admin/promos");
    return;
  } catch {
    return;
  }
}

/** Delete a promo code (orders that used it keep their discount). */
export async function deletePromo(id: string) {
  if (!(await authed())) return;
  const db = getDb();
  if (!db) return;
  try {
    await db.promo.delete({ where: { id } });
    revalidatePath("/admin/promos");
    return;
  } catch {
    return;
  }
}
