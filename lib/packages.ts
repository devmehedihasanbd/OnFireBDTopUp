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
  /** Stock count (owner's own numbers from his first store). */
  stock: number;
  /** Best-Deals-only row: shown ONLY on /topup/best-deals. */
  bestDeal: boolean;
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
    stock: 99613,
    bestDeal: false,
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
    stock: 1251,
    bestDeal: false,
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
    stock: 9246,
    bestDeal: false,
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
    stock: 988,
    bestDeal: false,
    sortOrder: 4,
    active: true,
  },
  /* --- Missing denominations from the reference UID page (added
   *  2026-11-30) — exact prices from the owner's first store. --- */
  {
    id: "fallback-50-diamonds",
    slug: "50-diamonds",
    name: "50 Diamonds",
    description: "৫০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 50,
    price: 36,
    oldPrice: null,
    badge: null,
    stock: 13,
    bestDeal: false,
    sortOrder: 29,
    active: true,
  },
  {
    id: "fallback-115-diamonds",
    slug: "115-diamonds",
    name: "115 Diamonds",
    description: "১১৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 115,
    price: 79,
    oldPrice: null,
    badge: null,
    stock: 2000,
    bestDeal: false,
    sortOrder: 30,
    active: true,
  },
  {
    id: "fallback-240-diamonds",
    slug: "240-diamonds",
    name: "240 Diamonds",
    description: "২৪০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 240,
    price: 148,
    oldPrice: null,
    badge: null,
    stock: 670,
    bestDeal: false,
    sortOrder: 31,
    active: true,
  },
  {
    id: "fallback-355-diamonds",
    slug: "355-diamonds",
    name: "355 Diamonds",
    description: "৩৫৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 355,
    price: 210,
    oldPrice: null,
    badge: null,
    stock: 9562,
    bestDeal: false,
    sortOrder: 32,
    active: true,
  },
  {
    id: "fallback-505-diamonds",
    slug: "505-diamonds",
    name: "505 Diamonds",
    description: "৫০৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 505,
    price: 290,
    oldPrice: null,
    badge: null,
    stock: 6347,
    bestDeal: false,
    sortOrder: 33,
    active: true,
  },
  {
    id: "fallback-610-diamonds",
    slug: "610-diamonds",
    name: "610 Diamonds",
    description: "৬১০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 610,
    price: 360,
    oldPrice: null,
    badge: null,
    stock: 9832,
    bestDeal: false,
    sortOrder: 34,
    active: true,
  },
  {
    id: "fallback-1090-diamonds",
    slug: "1090-diamonds",
    name: "1090 Diamonds",
    description: "১০৯০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 1090,
    price: 610,
    oldPrice: null,
    badge: null,
    stock: 9747,
    bestDeal: false,
    sortOrder: 35,
    active: true,
  },
  {
    id: "fallback-2530-diamonds",
    slug: "2530-diamonds",
    name: "2530 Diamonds",
    description: "২৫৩০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 2530,
    price: 1410,
    oldPrice: null,
    badge: null,
    stock: 9511,
    bestDeal: false,
    sortOrder: 36,
    active: true,
  },
  {
    id: "fallback-weekly-membership",
    slug: "weekly-membership",
    name: "Weekly Membership",
    description: "৭ দিনের Weekly মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    category: "WEEKLY",
    diamonds: null,
    price: 150,
    oldPrice: null,
    badge: null,
    stock: 9746,
    bestDeal: false,
    sortOrder: 37,
    active: true,
  },
  /* --- Weekly & Monthly page packs (live crawl 2026-11-30) --- */
  {
    id: "fallback-1x-weekly",
    slug: "1x-weekly",
    name: "1x Weekly",
    description: "১টি Weekly মেম্বারশিপ — ৭ দিনের সুবিধা।",
    category: "WEEKLY",
    diamonds: null,
    price: 145,
    oldPrice: null,
    badge: null,
    stock: 4016,
    bestDeal: false,
    sortOrder: 38,
    active: true,
  },
  {
    id: "fallback-2x-monthly",
    slug: "2x-monthly",
    name: "2x Monthly",
    description: "দুইটি Monthly মেম্বারশিপ একসাথে — ৬০ দিনের সুবিধা।",
    category: "MONTHLY",
    diamonds: null,
    price: 1440,
    oldPrice: null,
    badge: null,
    stock: 12367,
    bestDeal: false,
    sortOrder: 39,
    active: true,
  },
  {
    id: "fallback-2x-weekly-2x-monthly",
    slug: "2x-weekly-2x-monthly",
    name: "2x Weekly + 2x Monthly",
    description: "দুইটি Weekly + দুইটি Monthly মেম্বারশিপ একসাথে — সেরা কম্বো।",
    category: "MONTHLY",
    diamonds: null,
    price: 1700,
    oldPrice: null,
    badge: null,
    stock: 991,
    bestDeal: false,
    sortOrder: 40,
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
    stock: 385,
    bestDeal: false,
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
    stock: 9598,
    bestDeal: false,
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
    stock: 9954,
    bestDeal: false,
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
    stock: 9881,
    bestDeal: false,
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
    stock: 9953,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 2000,
    bestDeal: false,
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
    stock: 9246,
    bestDeal: false,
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
    stock: 9948,
    bestDeal: false,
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
    stock: 9901,
    bestDeal: false,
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
    stock: 9986,
    bestDeal: false,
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
    badge: "🔥 HOT",
    stock: 9997,
    bestDeal: false,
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
    stock: 9787,
    bestDeal: false,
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
    stock: 9520,
    bestDeal: false,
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
    stock: 8284,
    bestDeal: false,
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
    stock: 8566,
    bestDeal: false,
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
    stock: 8564,
    bestDeal: false,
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
    stock: 9999,
    bestDeal: false,
    sortOrder: 17,
    active: true,
  },
  /* --- Best-Deals-only rows (reference-exact curated list) ---
   *  Separate rows with their own sale price + stock; shown ONLY on
   *  /topup/best-deals. Regular pack prices never change. --- */
  {
    id: "fallback-weekly-membership-best-deal",
    slug: "weekly-membership-best-deal",
    name: "Weekly Membership",
    description: "৭ দিনের Weekly মেম্বারশিপ — Best Deals বিশেষ দাম।",
    category: "WEEKLY",
    diamonds: null,
    price: 140,
    oldPrice: null,
    badge: null,
    stock: 2000,
    bestDeal: true,
    sortOrder: 41,
    active: true,
  },
  {
    id: "fallback-25430-diamonds-best-deal",
    slug: "25430-diamonds-best-deal",
    name: "25430 Diamonds",
    description: "২৫৪৩০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 25430,
    price: 12035,
    oldPrice: null,
    badge: null,
    stock: 5,
    bestDeal: true,
    sortOrder: 42,
    active: true,
  },
  {
    id: "fallback-1x-monthly-offer-best-deal",
    slug: "1x-monthly-offer-best-deal",
    name: "1x Monthly Offer",
    description: "১টি Monthly মেম্বারশিপ — Best Deals বিশেষ অফার।",
    category: "MONTHLY",
    diamonds: null,
    price: 699,
    oldPrice: null,
    badge: null,
    stock: 2000,
    bestDeal: true,
    sortOrder: 43,
    active: true,
  },
  {
    id: "fallback-1240-diamonds-best-deal",
    slug: "1240-diamonds-best-deal",
    name: "1240 Diamonds",
    description: "১২৪০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 1240,
    price: 619,
    oldPrice: null,
    badge: null,
    stock: 915,
    bestDeal: true,
    sortOrder: 44,
    active: true,
  },
  {
    id: "fallback-2060-diamonds-best-deal",
    slug: "2060-diamonds-best-deal",
    name: "2060 Diamonds",
    description: "২০৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 2060,
    price: 850,
    oldPrice: null,
    badge: null,
    stock: 899,
    bestDeal: true,
    sortOrder: 45,
    active: true,
  },
  {
    id: "fallback-2560-diamonds-best-deal",
    slug: "2560-diamonds-best-deal",
    name: "2560 Diamonds",
    description: "২৫৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 2560,
    price: 1019,
    oldPrice: null,
    badge: null,
    stock: 947,
    bestDeal: true,
    sortOrder: 46,
    active: true,
  },
  {
    id: "fallback-5060-diamonds-best-deal",
    slug: "5060-diamonds-best-deal",
    name: "5060 Diamonds",
    description: "৫০৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 5060,
    price: 2520,
    oldPrice: null,
    badge: null,
    stock: 988,
    bestDeal: true,
    sortOrder: 47,
    active: true,
  },
  {
    id: "fallback-10120-diamonds-best-deal",
    slug: "10120-diamonds-best-deal",
    name: "10120 Diamonds",
    description: "১০১২০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।",
    category: "DIAMOND",
    diamonds: 10120,
    price: 6518,
    oldPrice: null,
    badge: null,
    stock: 9950,
    bestDeal: true,
    sortOrder: 48,
    active: true,
  },
  {
    id: "fallback-2x-monthly-best-deal",
    slug: "2x-monthly-best-deal",
    name: "2x Monthly",
    description: "দুইটি Monthly মেম্বারশিপ একসাথে — Best Deals বিশেষ দাম।",
    category: "MONTHLY",
    diamonds: null,
    price: 1250,
    oldPrice: null,
    badge: null,
    stock: 939,
    bestDeal: true,
    sortOrder: 49,
    active: true,
  },
  {
    id: "fallback-monthly-plus-weekly-best-deal",
    slug: "monthly-plus-weekly-best-deal",
    name: "1x Monthly + 1x Weekly",
    description: "Monthly + Weekly মেম্বারশিপ — Best Deals বিশেষ দাম।",
    category: "MONTHLY",
    diamonds: null,
    price: 790,
    oldPrice: null,
    badge: null,
    stock: 891,
    bestDeal: true,
    sortOrder: 50,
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
    stock: p.stock,
    bestDeal: p.bestDeal,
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

/* ------------------------------------------------------------------ */
/*  Category top-up pages — one page per category. The homepage tiles  */
/*  and OFFER cards link here; each page lists its packs with a        */
/*  package selector, and the existing OrderForm handles the rest       */
/*  (UID, payment, submit).                                            */
/* ------------------------------------------------------------------ */

export interface CategoryPageDef {
  /** Heading shown on the page (reference wording). */
  title: string;
  /** Short description under the heading. */
  description: string;
  /** Categories whose packs belong on this page (in display order). */
  categories: PackCategory[];
  /** When set, only these pack slugs are listed (for single-pack and
   *  best-deals pages). */
  slugs?: string[];
  /** Extra packs listed on this page in addition to its categories
   *  (e.g. the UID page also lists Weekly ৳150 + Monthly ৳730). */
  extraSlugs?: string[];
  /** Packs of these categories that are NOT listed here (e.g. the
   *  Weekly & Monthly page does not list Weekly Lite or the UID
   *  page's Weekly/Monthly packs). */
  excludeSlugs?: string[];
  /** "best" = diamond packs sorted by lowest price per diamond. */
  bestDeals?: boolean;
  /** Tile image used on the homepage / as the page header image. */
  image: string;
}

/* Tile/offer photos are the owner's own store artwork, embedded as
 * data URIs (lib/images/*) so they ship with the code — the snapshot
 * push cannot carry binary (JPEG) files. Originals are kept in
 * public/images/tiles/ and public/images/offers/ as backup. */
import { UID_TOP_UP_IMAGE } from "./images/uid-top-up";
import { LEVEL_UP_PASS_IMAGE } from "./images/level-up-pass";
import { WEEKLY_MONTHLY_IMAGE } from "./images/weekly-monthly";
import { WEEKLY_LITE_IMAGE } from "./images/weekly-lite";
import { FF_LIKE_IMAGE } from "./images/ff-like";
import { FIRST_TIME_OFFER_IMAGE } from "./images/first-time-offer";
import { BEST_DEAL_IMAGE } from "./images/best-deal";

export const CATEGORY_PAGES: Record<string, CategoryPageDef> = {
  "uid-top-up": {
    title: "UID TOP UP",
    description:
      "Free Fire ডায়মন্ড টপ-আপ — শুধু UID দিন, পাসওয়ার্ড লাগবে না।",
    categories: ["DIAMOND"],
    /* The UID page also lists Weekly ৳150 + Monthly ৳730
     * after the diamond packs. */
    extraSlugs: ["weekly-membership", "monthly-membership"],
    image: UID_TOP_UP_IMAGE,
  },
  "level-up-pass": {
    title: "Level Up Pass",
    description:
      "Level Up Pass — লেভেল অনুযায়ী ডায়মন্ড + টিকিট। শুধু Bangladesh সার্ভারের আইডিতে প্রযোজ্য।",
    categories: ["PASS"],
    image: LEVEL_UP_PASS_IMAGE,
  },
  "weekly-monthly": {
    title: "Weekly & Monthly",
    description:
      "Weekly ও Monthly মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    categories: ["WEEKLY", "MONTHLY"],
    /* This page does not list Weekly Lite (own page) or the
     * UID page's Weekly ৳150 / Monthly ৳730 packs. */
    excludeSlugs: ["weekly-lite", "weekly-membership", "monthly-membership"],
    image: WEEKLY_MONTHLY_IMAGE,
  },
  "weekly-lite": {
    title: "Weekly Lite",
    description: "৭ দিনের Weekly Lite মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    categories: ["WEEKLY"],
    slugs: ["weekly-lite"],
    image: WEEKLY_LITE_IMAGE,
  },
  "ff-like": {
    title: "FF Like",
    description:
      "FF Like আপনার Free Fire প্রোফাইলে যাবে — এটি ডায়মন্ড নয়, শুধু প্রোফাইল লাইক।",
    categories: ["LIKE"],
    image: FF_LIKE_IMAGE,
  },
  "first-time-offer": {
    title: "First Time Offer",
    description:
      "প্রথমবারের অর্ডারে বিশেষ অফার — একটি UID দিয়ে মাত্র একবার নেওয়া যাবে।",
    categories: ["OFFER"],
    image: FIRST_TIME_OFFER_IMAGE,
  },
  "ai-premium-pack": {
    title: "AI Premium Pack",
    description:
      "২০টি AI টুলের ৩০ দিনের অ্যাকসেস — পেমেন্টের পর অ্যাকসেস আপনার ইমেইলে পাঠানো হবে।",
    categories: ["AI"],
    image: "/images/offers/ai-premium-placeholder.svg",
  },
  "best-deals": {
    title: "Best Deals",
    description:
      "সেরা ডিলগুলো এক জায়গায় — শুধু এই পেজের জন্য বিশেষ দাম।",
    categories: ["DIAMOND", "WEEKLY", "MONTHLY"],
    /* Curated list, exactly like the reference's Best Deals page,
     * in the reference's own order. These are separate best-deal
     * rows (own sale price + stock) — regular prices never change. */
    slugs: [
      "weekly-membership-best-deal",
      "25430-diamonds-best-deal",
      "1x-monthly-offer-best-deal",
      "1240-diamonds-best-deal",
      "2060-diamonds-best-deal",
      "2560-diamonds-best-deal",
      "5060-diamonds-best-deal",
      "10120-diamonds-best-deal",
      "2x-monthly-best-deal",
      "monthly-plus-weekly-best-deal",
    ],
    bestDeals: true,
    image: BEST_DEAL_IMAGE,
  },
};

/** Packs for a category page, in display order (price ascending for
 *  diamond packs, sortOrder otherwise). Best-deal rows appear ONLY
 *  on the Best Deals page, in the curated slug order. */
export function packsForCategoryPage(
  def: CategoryPageDef,
  allPacks: Pack[]
): Pack[] {
  let packs = def.slugs
    ? allPacks.filter((p) => def.slugs!.includes(p.slug))
    : allPacks.filter((p) => def.categories.includes(p.category));
  if (!def.bestDeals) {
    // Best-deal rows (own sale price + stock) never leak onto the
    // UID grid or any other category page.
    packs = packs.filter((p) => !p.bestDeal);
  }
  if (def.extraSlugs) {
    for (const extra of allPacks.filter((p) =>
      def.extraSlugs!.includes(p.slug)
    )) {
      if (!packs.some((p) => p.slug === extra.slug)) packs.push(extra);
    }
  }
  if (def.excludeSlugs) {
    packs = packs.filter((p) => !def.excludeSlugs!.includes(p.slug));
  }
  if (def.bestDeals && def.slugs) {
    // Curated list — keep the reference's own order.
    const order = new Map(def.slugs.map((s, i) => [s, i]));
    packs = [...packs].sort(
      (a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99)
    );
  } else if (def.categories.includes("DIAMOND")) {
    // Diamond packs first (ascending), then memberships after them —
    // the reference UID page lists Weekly/Monthly after the diamonds.
    packs = [...packs].sort(
      (a, b) =>
        (a.diamonds === null ? 1 : 0) - (b.diamonds === null ? 1 : 0) ||
        (a.diamonds ?? 0) - (b.diamonds ?? 0) ||
        a.price - b.price
    );
  } else {
    packs = [...packs].sort((a, b) => a.price - b.price);
  }
  return packs;
}

/** Diamond packs with a real discount (oldPrice set) — the flash sale.
 *  Empty when no sale is configured (never invented). */
export function flashSalePacks(allPacks: Pack[]): Pack[] {
  return allPacks
    .filter((p) => p.active && p.oldPrice !== null && p.oldPrice > p.price)
    .sort((a, b) => b.oldPrice! - b.price - (a.oldPrice! - a.price));
}

/** All 20 AI tools in the AI Premium Pack, exactly as listed on the
 *  reference's AI page (30 days access, delivered to the buyer's
 *  email). */
export const AI_TOOLS: string[] = [
  "ChatGPT",
  "Gemini",
  "Claude",
  "Grok",
  "CapCut",
  "Replit",
  "Antigravity",
  "Cursor",
  "Kiro",
  "Perplexity",
  "Canva",
  "Grammarly",
  "Notion",
  "QuillBot",
  "Midjourney",
  "Leonardo AI",
  "Runway",
  "ElevenLabs",
  "Gamma",
  "Lovable",
];
