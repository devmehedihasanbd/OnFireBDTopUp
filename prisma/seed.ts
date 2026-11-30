// On Fire seed: top-up packages + default site settings.
// Run with: npx prisma db seed   (needs DATABASE_URL)
// Idempotent: every row is upserted by its unique key/slug.

import { PrismaClient, PackageCategory } from "@prisma/client";

const db = new PrismaClient();

type PackSeed = {
  slug: string;
  name: string;
  description: string;
  category: PackageCategory;
  diamonds: number | null;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  sortOrder: number;
  active: boolean;
};

// Pack prices are the store's launch prices, matching the reference
// site's tiers for Level Up Pass and First-Time Offer.
const PACKS: PackSeed[] = [
  {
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
  /* --- Missing denominations from the reference UID page (added
   *  2026-11-30) — exact prices from the owner's first store. --- */
  {
    slug: "50-diamonds",
    name: "50 Diamonds",
    description: "৫০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 50,
    price: 36,
    oldPrice: null,
    badge: null,
    sortOrder: 29,
    active: true,
  },
  {
    slug: "115-diamonds",
    name: "115 Diamonds",
    description: "১১৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 115,
    price: 79,
    oldPrice: null,
    badge: null,
    sortOrder: 30,
    active: true,
  },
  {
    slug: "240-diamonds",
    name: "240 Diamonds",
    description: "২৪০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 240,
    price: 148,
    oldPrice: null,
    badge: null,
    sortOrder: 31,
    active: true,
  },
  {
    slug: "355-diamonds",
    name: "355 Diamonds",
    description: "৩৫৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 355,
    price: 210,
    oldPrice: null,
    badge: null,
    sortOrder: 32,
    active: true,
  },
  {
    slug: "505-diamonds",
    name: "505 Diamonds",
    description: "৫০৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 505,
    price: 290,
    oldPrice: null,
    badge: null,
    sortOrder: 33,
    active: true,
  },
  {
    slug: "610-diamonds",
    name: "610 Diamonds",
    description: "৬১০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 610,
    price: 360,
    oldPrice: null,
    badge: null,
    sortOrder: 34,
    active: true,
  },
  {
    slug: "1090-diamonds",
    name: "1090 Diamonds",
    description: "১০৯০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 1090,
    price: 610,
    oldPrice: null,
    badge: null,
    sortOrder: 35,
    active: true,
  },
  {
    slug: "2530-diamonds",
    name: "2530 Diamonds",
    description: "২৫৩০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।",
    category: "DIAMOND",
    diamonds: 2530,
    price: 1410,
    oldPrice: null,
    badge: null,
    sortOrder: 36,
    active: true,
  },
  {
    slug: "weekly-membership",
    name: "Weekly Membership",
    description: "৭ দিনের Weekly মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।",
    category: "WEEKLY",
    diamonds: null,
    price: 150,
    oldPrice: null,
    badge: null,
    sortOrder: 37,
    active: true,
  },
  /* --- Weekly & Monthly page packs (live crawl 2026-11-30) --- */
  {
    slug: "1x-weekly",
    name: "1x Weekly",
    description: "১টি Weekly মেম্বারশিপ — ৭ দিনের সুবিধা।",
    category: "WEEKLY",
    diamonds: null,
    price: 145,
    oldPrice: null,
    badge: null,
    sortOrder: 38,
    active: true,
  },
  {
    slug: "2x-monthly",
    name: "2x Monthly",
    description: "দুইটি Monthly মেম্বারশিপ একসাথে — ৬০ দিনের সুবিধা।",
    category: "MONTHLY",
    diamonds: null,
    price: 1440,
    oldPrice: null,
    badge: null,
    sortOrder: 39,
    active: true,
  },
  {
    slug: "2x-weekly-2x-monthly",
    name: "2x Weekly + 2x Monthly",
    description: "দুইটি Weekly + দুইটি Monthly মেম্বারশিপ একসাথে — সেরা কম্বো।",
    category: "MONTHLY",
    diamonds: null,
    price: 1700,
    oldPrice: null,
    badge: null,
    sortOrder: 40,
    active: true,
  },
  {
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

const SETTINGS: Record<string, string> = {
  store_name: "On Fire",
  store_tagline: "BD TopUp",
  domain: "onfirebdtopup.com",
  logo_image: "",
  /* Contact — the owner's own public contact details, as shown on his
   * first store (chortopup.net). */
  contact_phone: "+8801981921521",
  contact_email: "chortopup@gmail.com",
  telegram_url: "https://t.me/chortopup1",
  facebook_url: "",
  support_hours: "9AM - 12 PM",
  /* Flash-sale end time (ISO datetime). Empty = no flash sale. */
  flash_sale_ends_at: "",
  footer_about:
    "On Fire — বাংলাদেশের গেমারদের জন্য দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু আপনার UID দিন, পাসওয়ার্ড কখনো লাগবে না।",
  /* Payment numbers — the owner's own numbers, published by his
   * first store's public payment-methods endpoint (bKash auto-pay
   * and Nagad share the same number). */
  payment_bkash_number: "01353633069",
  payment_nagad_number: "01353633069",
  payment_rocket_number: "01934736166",
  payment_bkash_active: "true",
  payment_nagad_active: "true",
  payment_rocket_active: "true",
};

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log("No DATABASE_URL set — skipping seed (nothing to do).");
    return;
  }

  for (const pack of PACKS) {
    await db.package.upsert({
      where: { slug: pack.slug },
      update: {
        name: pack.name,
        description: pack.description,
        category: pack.category,
        diamonds: pack.diamonds,
        price: pack.price,
        oldPrice: pack.oldPrice,
        badge: pack.badge,
        sortOrder: pack.sortOrder,
        active: pack.active,
      },
      create: pack,
    });
  }
  console.log(`Seeded ${PACKS.length} packages.`);

  for (const [key, value] of Object.entries(SETTINGS)) {
    await db.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }
  console.log(`Seeded ${Object.keys(SETTINGS).length} settings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
