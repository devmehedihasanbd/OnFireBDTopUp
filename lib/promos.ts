/* ------------------------------------------------------------------ */
/*  Promo (coupon) codes — server-side validation.                     */
/*                                                                     */
/*  Codes are created by the owner from /admin/promos; nothing is      */
/*  hardcoded here. A code is valid only when it exists, is active,    */
/*  and has not expired. The discount is a percent of the order        */
/*  total (whole taka, rounded down).                                  */
/* ------------------------------------------------------------------ */

import type { PrismaClient } from "@prisma/client";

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
  return {
    ok: true,
    discountPercent: promo.discountPercent,
    discount: discountFor(total, promo.discountPercent),
    code,
  };
}
