/* ------------------------------------------------------------------ */
/*  Promo (coupon) codes — server-side validation.                     */
/*                                                                     */
/*  Codes are created by the owner from /admin/promos; nothing is      */
/*  hardcoded here. A code is valid only when it exists, is active,    */
/*  has not expired, has uses left (when maxUses is set), and does     */
/*  not make the order total drop below ৳1. The discount is a percent  */
/*  of the order total (whole taka, rounded down).                      */
/* ------------------------------------------------------------------ */

import type { Prisma, PrismaClient } from "@prisma/client";

/** Minimum payable total after a coupon (whole taka). A promo that
 *  would make the order free (or negative) is rejected at use time
 *  instead of capping discountPercent below 100 at creation — the
 *  owner may still create a 100% code, it just cannot produce a
 *  ৳0 order. The order route also guards total >= 1 server-side. */
export const MIN_PAYABLE_TOTAL = 1;

export interface PromoCheck {
  ok: boolean;
  /** Discount percent (0 when invalid). */
  discountPercent: number;
  /** Taka discount on the given total (0 when invalid). */
  discount: number;
  /** Bengali error when invalid. */
  error?: string;
  /** Normalised code (upper-case, trimmed). */
  code: string;
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function discountFor(total: number, discountPercent: number): number {
  if (discountPercent <= 0 || total <= 0) return 0;
  return Math.floor((total * discountPercent) / 100);
}

export async function validatePromoCode(
  db: PrismaClient,
  rawCode: string,
  total: number
): Promise<PromoCheck> {
  const code = normalizePromoCode(rawCode);
  if (!code) {
    return { ok: false, discountPercent: 0, discount: 0, error: "কুপন কোড দিন।", code };
  }
  const promo = await db.promo.findUnique({ where: { code } });
  if (!promo) {
    return { ok: false, discountPercent: 0, discount: 0, error: "কুপন কোডটি সঠিক নয়।", code };
  }
  if (!promo.active) {
    return { ok: false, discountPercent: 0, discount: 0, error: "এই কুপন কোডটি এখন বন্ধ আছে।", code };
  }
  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) {
    return { ok: false, discountPercent: 0, discount: 0, error: "এই কুপন কোডের মেয়াদ শেষ হয়ে গেছে।", code };
  }
  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return { ok: false, discountPercent: 0, discount: 0, error: "এই কুপন কোডের ব্যবহারের সীমা শেষ হয়ে গেছে।", code };
  }
  const discount = discountFor(total, promo.discountPercent);
  if (total >= MIN_PAYABLE_TOTAL && total - discount < MIN_PAYABLE_TOTAL) {
    return { ok: false, discountPercent: 0, discount: 0, error: "কুপন ছাড়ের পর মোট কমপক্ষে ৳১ হতে হবে।", code };
  }
  return {
    ok: true,
    discountPercent: promo.discountPercent,
    discount,
    code,
  };
}

/**
 * Atomically consume one use of a promo code inside the order
 * transaction. Re-reads the promo row in the transaction, re-checks
 * the usage limit, then increments usedCount only when it is still
 * exactly the value just read — if a concurrent order took the last
 * use in between, 0 rows match and the caller must abort the order.
 * Returns true when the use was recorded, false when the code ran
 * out (or vanished / was deactivated) mid-checkout.
 */
export async function consumePromoUse(
  tx: Prisma.TransactionClient,
  code: string
): Promise<boolean> {
  const promo = await tx.promo.findUnique({ where: { code } });
  if (!promo || !promo.active) return false;
  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return false;
  }
  const res = await tx.promo.updateMany({
    where: { code, usedCount: promo.usedCount },
    data: { usedCount: { increment: 1 } },
  });
  return res.count === 1;
}
