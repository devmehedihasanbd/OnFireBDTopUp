/* ------------------------------------------------------------------ */
/*  Top-up packages.                                                   */
/*                                                                     */
/*  FALLBACK_PACKAGES is the built-in pack list, used when the         */
/*  database is not configured (and during `next build`, when getDb()  */
/*  intentionally returns null). It mirrors prisma/seed.ts exactly —   */
/*  keep the two in sync when prices change. The database is the       */
/*  source of truth at runtime; the admin panel edits it.              */
/* ------------------------------------------------------------------ */

import { getDb } from "./db";
import type { Package, PackageCategory } from "@prisma/client";

export type PackCategory = PackageCategory;

export interface Pack {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: PackCategory;
  diamonds: number | null;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  sortOrder: number;
  active: boolean;
}

export const CATEGORY_LABELS: Record<PackCategory, string> = {
  DIAMOND: "ডায়মন্ড",
  LIKE: "FF Like",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  PASS: "Pass",
  OFFER: "অফার",
  AI: "AI প্রিমিয়াম",
};

export const CATEGORY_ORDER: PackCategory[] = [
  "DIAMOND",
  "LIKE",
  "WEEKLY",
  "MONTHLY",
  "PASS",
  "OFFER",
  "AI",
];

/** Built-in pack list — mirrors prisma/seed.ts (launch prices). */
export const FALLBACK_PACKAGES: Pack[] = [
  {
    id: "fallback-25-diamonds",
    slug: "25-diamonds",
    name: "25 Diamonds",
    description: "২৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 25,
    price: 22,
    oldPrice: null,
    badge: null,
    sortOrder: 1,
    active: true,
  },
  {
    id: "fallback-1240-diamonds",
    slug: "1240-diamonds",
    name: "1240 Diamonds",
    description: "১২৪০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 1240,
    price: 710,
    oldPrice: null,
    badge: "জনপ্রিয়",
    sortOrder: 2,
    active: true,
  },
  {
    id: "fallback-3050-diamonds",
    slug: "3050-diamonds",
    name: "3050 Diamonds",
    description: "৩০৫০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 3050,
    price: 1099,
    oldPrice: null,
    badge: "সেরা ডিল",
    sortOrder: 3,
    active: true,
  },
  {
    id: "fallback-5060-diamonds",
    slug: "5060-diamonds",
    name: "5060 Diamonds",
    description: "৫০৬০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 5060,
    price: 2895,
    oldPrice: null,
    badge: null,
    sortOrder: 4,
    active: true,
  },
  {
    id: "fallback-weekly-lite",
    slug: "weekly-lite",
    name: "Weekly Lite",
    description: "৭ দিনের Weekly Lite মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    category: "WEEKLY",
    diamonds: null,
    price: 45,
    oldPrice: null,
    badge: null,
    sortOrder: 5,
    active: true,
  },
  {
    id: "fallback-2x-weekly",
    slug: "2x-weekly",
    name: "2x Weekly",
    description: "দুইটি Weekly মেম্বারশিপ একসাথে — ১৪ দিনের সুবিধা।",
    category: "WEEKLY",
    diamonds: null,
    price: 280,
    oldPrice: null,
    badge: null,
    sortOrder: 6,
    active: true,
  },
  {
    id: "fallback-monthly-membership",
    slug: "monthly-membership",
    name: "Monthly Membership",
    description: "৩০ দিনের Monthly মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    category: "MONTHLY",
    diamonds: null,
    price: 730,
    oldPrice: null,
    badge: "জনপ্রিয়",
    sortOrder: 7,
    active: true,
  },
  {
    id: "fallback-1x-monthly",
    slug: "1x-monthly",
    name: "1x Monthly",
    description: "১টি Monthly মেম্বারশিপ — ৩০ দিনের সুবিধা।",
    category: "MONTHLY",
    diamonds: null,
    price: 750,
    oldPrice: null,
    badge: null,
    sortOrder: 8,
    active: true,
  },
  {
    id: "fallback-monthly-plus-weekly",
    slug: "monthly-plus-weekly",
    name: "1x Monthly + 1x Weekly",
    description: "Monthly মেম্বারশিপ + Weekly মেম্বারশিপ — একসাথে সেরা কম্বো।",
    category: "MONTHLY",
    diamonds: null,
    price: 790,
    oldPrice: null,
    badge: "সেরা ডিল",
    sortOrder: 9,
    active: true,
  },
  {
    id: "fallback-level-up-pass-6",
    slug: "level-up-pass-6",
    name: "Level Up Pass — 6 Level",
    description:
      "৬ লেভেলের Level Up Pass — ১২০টি ডায়মন্ড + ৩টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 120,
    price: 38,
    oldPrice: null,
    badge: null,
    sortOrder: 18,
    active: true,
  },
  {
    id: "fallback-level-up-pass-10",
    slug: "level-up-pass-10",
    name: "Level Up Pass — 10 Level",
    description:
      "১০ লেভেলের Level Up Pass — ২০০টি ডায়মন্ড + ৩টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 200,
    price: 65,
    oldPrice: null,
    badge: null,
    sortOrder: 19,
    active: true,
  },
  {
    id: "fallback-level-up-pass-15",
    slug: "level-up-pass-15",
    name: "Level Up Pass — 15 Level",
    description:
      "১৫ লেভেলের Level Up Pass — ২০০টি ডায়মন্ড + ৩টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 200,
    price: 70,
    oldPrice: null,
    badge: null,
    sortOrder: 20,
    active: true,
  },
  {
    id: "fallback-level-up-pass-20",
    slug: "level-up-pass-20",
    name: "Level Up Pass — 20 Level",
    description:
      "২০ লেভেলের Level Up Pass — ২০০টি ডায়মন্ড + ৩টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 200,
    price: 70,
    oldPrice: null,
    badge: null,
    sortOrder: 21,
    active: true,
  },
  {
    id: "fallback-level-up-pass-25",
    slug: "level-up-pass-25",
    name: "Level Up Pass — 25 Level",
    description:
      "২৫ লেভেলের Level Up Pass — ২০০টি ডায়মন্ড + ৩টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 200,
    price: 70,
    oldPrice: null,
    badge: null,
    sortOrder: 22,
    active: true,
  },
  {
    id: "fallback-level-up-pass-30",
    slug: "level-up-pass-30",
    name: "Level Up Pass — 30 Level",
    description:
      "৩০ লেভেলের Level Up Pass — ৩৫০টি ডায়মন্ড + ৫টি টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    category: "PASS",
    diamonds: 350,
    price: 105,
    oldPrice: null,
    badge: null,
    sortOrder: 23,
    active: true,
  },
  {
    id: "fallback-first-time-offer-3050-diamonds",
    slug: "first-time-offer-3050-diamonds",
    name: "First-Time Offer — 3050 Diamond",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — ৩০৫০টি ডায়মন্ড। একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    category: "OFFER",
    diamonds: 3050,
    price: 1099,
    oldPrice: null,
    badge: null,
    sortOrder: 24,
    active: true,
  },
  {
    id: "fallback-first-time-offer-5500-diamonds",
    slug: "first-time-offer-5500-diamonds",
    name: "First-Time Offer — 5500 Diamond",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — ৫৫০০টি ডায়মন্ড। একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    category: "OFFER",
    diamonds: 5500,
    price: 2099,
    oldPrice: null,
    badge: null,
    sortOrder: 25,
    active: true,
  },
  {
    id: "fallback-first-time-offer-10500-diamonds",
    slug: "first-time-offer-10500-diamonds",
    name: "First-Time Offer — 10500 Diamond",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — ১০৫০০টি ডায়মন্ড। একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    category: "OFFER",
    diamonds: 10500,
    price: 3099,
    oldPrice: null,
    badge: null,
    sortOrder: 26,
    active: true,
  },
  {
    id: "fallback-first-time-offer-15000-diamonds",
    slug: "first-time-offer-15000-diamonds",
    name: "First-Time Offer — 15000 Diamond",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — ১৫০০০টি ডায়মন্ড। একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    category: "OFFER",
    diamonds: 15000,
    price: 5500,
    oldPrice: null,
    badge: "জনপ্রিয়",
    sortOrder: 27,
    active: true,
  },
  {
    id: "fallback-first-time-offer-25000-diamonds",
    slug: "first-time-offer-25000-diamonds",
    name: "First-Time Offer — 25000 Diamond",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — ২৫০০০টি ডায়মন্ড। একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    category: "OFFER",
    diamonds: 25000,
    price: 11000,
    oldPrice: null,
    badge: null,
    sortOrder: 28,
    active: true,
  },
  {
    id: "fallback-ff-like-200",
    slug: "ff-like-200",
    name: "200 FF Like",
    description: "২০০টি FF লাইক — আপনার Free Fire প্রোফাইলে যাবে। এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    category: "LIKE",
    diamonds: null,
    price: 35,
    oldPrice: null,
    badge: null,
    sortOrder: 12,
    active: true,
  },
  {
    id: "fallback-ff-like-3000-15-days",
    slug: "ff-like-3000-15-days",
    name: "3000 FF Like — ১৫ দিনের প্যাকেজ",
    description: "১৫ দিন ধরে মোট ৩০০০টি FF লাইক আপনার প্রোফাইলে যাবে। এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    category: "LIKE",
    diamonds: null,
    price: 299,
    oldPrice: null,
    badge: null,
    sortOrder: 13,
    active: true,
  },
  {
    id: "fallback-ff-like-6000-30-days",
    slug: "ff-like-6000-30-days",
    name: "6000 FF Like — ৩০ দিনের প্যাকেজ",
    description: "৩০ দিন ধরে মোট ৬০০০টি FF লাইক আপনার প্রোফাইলে যাবে। এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    category: "LIKE",
    diamonds: null,
    price: 499,
    oldPrice: null,
    badge: null,
    sortOrder: 14,
    active: true,
  },
  {
    id: "fallback-ff-like-12000-60-days",
    slug: "ff-like-12000-60-days",
    name: "12000 FF Like — ৬০ দিনের প্যাকেজ",
    description: "৬০ দিন ধরে মোট ১২০০০টি FF লাইক আপনার প্রোফাইলে যাবে। এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    category: "LIKE",
    diamonds: null,
    price: 849,
    oldPrice: null,
    badge: "জনপ্রিয়",
    sortOrder: 15,
    active: true,
  },
  {
    id: "fallback-ff-like-15000-75-days",
    slug: "ff-like-15000-75-days",
    name: "15000 FF Like — ৭৫ দিনের প্যাকেজ",
    description: "৭৫ দিন ধরে মোট ১৫০০০টি FF লাইক আপনার প্রোফাইলে যাবে। এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    category: "LIKE",
    diamonds: null,
    price: 1049,
    oldPrice: null,
    badge: null,
    sortOrder: 16,
    active: true,
  },
  {
    id: "fallback-ai-premium-pack",
    slug: "ai-premium-pack",
    name: "AI Premium Pack",
    description: "২০টি AI টুলের ৩০ দিনের অ্যাকসেস — ChatGPT, Gemini, Claudeসহ আরও অনেক কিছু। পেমেন্টের পর অ্যাকসেস আপনার ইমেইলে পাঠানো হবে।",
    category: "AI",
    diamonds: null,
    price: 1299,
    oldPrice: null,
    badge: "জনপ্রিয়",
    sortOrder: 17,
    active: true,
  },
];

function toPack(p: Package): Pack {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description ?? "",
    category: p.category,
    diamonds: p.diamonds,
    price: p.price,
    oldPrice: p.oldPrice,
    badge: p.badge,
    sortOrder: p.sortOrder,
    active: p.active,
  };
}

/** Active packages, DB first, built-in list as fallback. */
export async function getActivePackages(): Promise<Pack[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.package.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      });
      if (rows.length > 0) return rows.map(toPack);
    } catch {
      // fall through to the built-in list
    }
  }
  return FALLBACK_PACKAGES.filter((p) => p.active);
}

/** One package by slug, DB first, built-in list as fallback. */
export async function getPackageBySlug(slug: string): Promise<Pack | null> {
  const db = getDb();
  if (db) {
    try {
      const row = await db.package.findUnique({ where: { slug } });
      if (row) return toPack(row);
    } catch {
      // fall through
    }
  }
  return FALLBACK_PACKAGES.find((p) => p.slug === slug) ?? null;
}

/** All packages (active + inactive) for the admin panel. */
export async function getAllPackages(): Promise<Pack[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.package.findMany({ orderBy: { sortOrder: "asc" } });
      if (rows.length > 0) return rows.map(toPack);
    } catch {
      // fall through
    }
  }
  return [...FALLBACK_PACKAGES].sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Inactive packs shown as "coming soon" on the home page
 * (price ৳0 until the owner sets a price and activates them).
 * Never orderable from here.
 */
export async function getComingSoonPackages(): Promise<Pack[]> {
  const all = await getAllPackages();
  return all.filter((p) => !p.active);
}
