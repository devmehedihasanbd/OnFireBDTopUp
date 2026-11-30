/* ------------------------------------------------------------------ */
/*  Store settings — everything editable from /admin/settings and     */
/*  /admin/payments.                                                   */
/*                                                                     */
/*  Stored in the Setting table; falls back to sane defaults when the  */
/*  database is not configured (or during `next build`, when getDb()   */
/*  intentionally returns null). Payment numbers default to EMPTY —    */
/*  the owner fills them in from /admin/payments.                      */
/* ------------------------------------------------------------------ */

import { getDb } from "./db";

export type PaymentMethodKey = "bkash" | "nagad" | "rocket";

export const PAYMENT_METHODS: {
  key: PaymentMethodKey;
  label: string;
  color: string;
}[] = [
  { key: "bkash", label: "bKash", color: "#e2136e" },
  { key: "nagad", label: "Nagad", color: "#f6921e" },
  { key: "rocket", label: "Rocket", color: "#8c3494" },
];

export interface StoreSettings {
  /** Main displayed name: "On Fire" (BD TopUp is the subtitle). */
  storeName: string;
  storeTagline: string;
  /** Canonical domain (not registered by this app — setup comes later). */
  domain: string;
  /** Logo image (data-URL or https URL); empty = built-in flame mark. */
  logoImage: string;
  /** Homepage hero banner — image empty = built-in fire-theme design. */
  heroBannerImage: string;
  heroBannerTitle: string;
  heroBannerSubtitle: string;
  /** Notice ticker sentences, in order — one per line in admin. */
  noticeItems: string[];
  /** Contact */
  contactPhone: string;
  contactEmail: string;
  telegramUrl: string;
  facebookUrl: string;
  /** Support hours shown in Contact & Support, e.g. "9AM - 12 PM". */
  supportHours: string;
  footerAbout: string;
  /** Flash-sale end time (ISO datetime, e.g. 2026-12-05T23:59:00+06:00).
   *  Empty = no flash sale — the FLASH SALE section stays hidden. */
  flashSaleEndsAt: string;
  /** Payment numbers — empty until the owner fills them in admin. */
  paymentBkashNumber: string;
  paymentNagadNumber: string;
  paymentRocketNumber: string;
  paymentBkashActive: boolean;
  paymentNagadActive: boolean;
  paymentRocketActive: boolean;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "On Fire",
  storeTagline: "BD TopUp",
  domain: "onfirebdtopup.com",
  logoImage: "",
  heroBannerImage: "",
  heroBannerTitle: "ডায়মন্ড পৌঁছে যাবে কয়েক মিনিটে",
  heroBannerSubtitle:
    "শুধু আপনার Free Fire UID দিন — পাসওয়ার্ড কখনো লাগবে না। bKash, Nagad অথবা Rocket-এ পেমেন্ট করে ট্রানজাকশন আইডি দিন, ডায়মন্ড চলে যাবে আপনার অ্যাকাউন্টে।",
  noticeItems: [
    "অর্ডার করা যায় ২৪ ঘণ্টা — কোনো সমস্যা হলে সাপোর্টে মেসেজ করুন।",
  ],
  /* Contact — the owner's own public contact details, as shown on his
   *  first store (chortopup.net). */
  contactPhone: "+8801981921521",
  contactEmail: "chortopup@gmail.com",
  telegramUrl: "https://t.me/chortopup1",
  facebookUrl: "",
  supportHours: "9AM - 12 PM",
  footerAbout:
    "On Fire — বাংলাদেশের গেমারদের জন্য দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু আপনার UID দিন, পাসওয়ার্ড কখনো লাগবে না।",
  flashSaleEndsAt: "",
  /* Payment numbers — the owner's own numbers, published by his
   * first store's public payment-methods endpoint (bKash auto-pay
   * and Nagad share the same number). */
  paymentBkashNumber: "01353633069",
  paymentNagadNumber: "01353633069",
  paymentRocketNumber: "01934736166",
  paymentBkashActive: true,
  paymentNagadActive: true,
  paymentRocketActive: true,
};

/** Payment number for a method, or "" when not configured yet. */
export function paymentNumber(
  settings: StoreSettings,
  method: PaymentMethodKey
): string {
  if (method === "bkash") return settings.paymentBkashNumber;
  if (method === "nagad") return settings.paymentNagadNumber;
  return settings.paymentRocketNumber;
}

export function paymentActive(
  settings: StoreSettings,
  method: PaymentMethodKey
): boolean {
  if (method === "bkash") return settings.paymentBkashActive;
  if (method === "nagad") return settings.paymentNagadActive;
  return settings.paymentRocketActive;
}

/** True when at least one payment method has a number configured. */
export function hasAnyPaymentNumber(settings: StoreSettings): boolean {
  return (
    (settings.paymentBkashActive && settings.paymentBkashNumber.trim() !== "") ||
    (settings.paymentNagadActive && settings.paymentNagadNumber.trim() !== "") ||
    (settings.paymentRocketActive && settings.paymentRocketNumber.trim() !== "")
  );
}

/** Raw key→value map of the Setting table (empty when DB unavailable). */
export async function getSettingsMap(): Promise<Map<string, string>> {
  const db = getDb();
  if (!db) return new Map();
  try {
    const rows = await db.setting.findMany();
    return new Map(rows.map((r) => [r.key, r.value]));
  } catch {
    return new Map();
  }
}

function str(map: Map<string, string>, key: string, fallback: string): string {
  const v = map.get(key);
  return v === undefined ? fallback : v;
}

function bool(map: Map<string, string>, key: string, fallback: boolean): boolean {
  const v = map.get(key);
  if (v === undefined) return fallback;
  return v === "true";
}

/**
 * Notice ticker sentences: stored one per line. Empty / missing setting
 * falls back to the default list; blank lines are dropped.
 */
export function parseNoticeItems(
  raw: string | undefined,
  fallback: string[]
): string[] {
  if (raw === undefined) return fallback;
  const items = raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return items.length > 0 ? items : fallback;
}

export async function getSettings(): Promise<StoreSettings> {
  const map = await getSettingsMap();
  const d = DEFAULT_SETTINGS;
  return {
    storeName: str(map, "store_name", d.storeName),
    storeTagline: str(map, "store_tagline", d.storeTagline),
    domain: str(map, "domain", d.domain),
    logoImage: str(map, "logo_image", d.logoImage),
    heroBannerImage: str(map, "hero_banner_image", d.heroBannerImage),
    heroBannerTitle: str(map, "hero_banner_title", d.heroBannerTitle),
    heroBannerSubtitle: str(
      map,
      "hero_banner_subtitle",
      d.heroBannerSubtitle
    ),
    noticeItems: parseNoticeItems(map.get("notice_items"), d.noticeItems),
    contactPhone: str(map, "contact_phone", d.contactPhone),
    contactEmail: str(map, "contact_email", d.contactEmail),
    telegramUrl: str(map, "telegram_url", d.telegramUrl),
    facebookUrl: str(map, "facebook_url", d.facebookUrl),
    supportHours: str(map, "support_hours", d.supportHours),
    footerAbout: str(map, "footer_about", d.footerAbout),
    flashSaleEndsAt: str(map, "flash_sale_ends_at", d.flashSaleEndsAt),
    paymentBkashNumber: str(map, "payment_bkash_number", d.paymentBkashNumber),
    paymentNagadNumber: str(map, "payment_nagad_number", d.paymentNagadNumber),
    paymentRocketNumber: str(map, "payment_rocket_number", d.paymentRocketNumber),
    paymentBkashActive: bool(map, "payment_bkash_active", d.paymentBkashActive),
    paymentNagadActive: bool(map, "payment_nagad_active", d.paymentNagadActive),
    paymentRocketActive: bool(map, "payment_rocket_active", d.paymentRocketActive),
  };
}
