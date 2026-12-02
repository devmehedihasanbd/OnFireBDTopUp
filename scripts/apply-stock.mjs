/**
 * Apply stock counts + Best-Deals-only rows to the LIVE On Fire database.
 *
 * Stock counts are the owner's own numbers from his first store
 * (chortopup.net product data). Zero-stock packs were set to 2000 by
 * the owner on 2026-12-02, so they show "✓ 2.0k avail." and stay
 * buyable. Best-Deals rows are separate rows with their own sale
 * price + stock — regular pack prices NEVER change here.
 *
 * PREREQUISITE: migration 0005_stock must be applied first
 * (it adds the "stock" and "bestDeal" columns). Run with:
 *
 *   DATABASE_URL='postgres://...' node scripts/apply-stock.mjs
 *
 * The script NEVER prints the DATABASE_URL. It is idempotent
 * (upserts by slug / updates by slug) — safe to re-run.
 */

import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set — refusing to run.");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

/* Stock for the 38 live packs, by slug. The regular 3050 Diamonds
 * pack has no separate stock on the reference (only the First-Time
 * Offer 3050 does), so it uses that denomination's stock (9246). */
const STOCK = {
  "25-diamonds": 99613,
  "50-diamonds": 13,
  "115-diamonds": 2000,
  "240-diamonds": 670,
  "355-diamonds": 9562,
  "505-diamonds": 6347,
  "610-diamonds": 9832,
  "1090-diamonds": 9747,
  "1240-diamonds": 1251,
  "2530-diamonds": 9511,
  "3050-diamonds": 9246,
  "5060-diamonds": 988,
  "weekly-lite": 385,
  "2x-weekly": 9598,
  "weekly-membership": 9746,
  "1x-weekly": 4016,
  "monthly-membership": 9954,
  "1x-monthly": 9881,
  "monthly-plus-weekly": 9953,
  "2x-monthly": 12367,
  "2x-weekly-2x-monthly": 991,
  "ff-like-200": 9787,
  "ff-like-3000-15-days": 9520,
  "ff-like-6000-30-days": 8284,
  "ff-like-12000-60-days": 8566,
  "ff-like-15000-75-days": 8564,
  "ai-premium-pack": 9999,
  "level-up-pass-6": 2000,
  "level-up-pass-10": 2000,
  "level-up-pass-15": 2000,
  "level-up-pass-20": 2000,
  "level-up-pass-25": 2000,
  "level-up-pass-30": 2000,
  "first-time-offer-3050-diamonds": 9246,
  "first-time-offer-5500-diamonds": 9948,
  "first-time-offer-10500-diamonds": 9901,
  "first-time-offer-15000-diamonds": 9986,
  "first-time-offer-25000-diamonds": 9997,
};

/* Best-Deals-only rows (curated list, reference order). Own sale
 * price + stock; shown ONLY on /topup/best-deals. */
const BEST_DEALS = [
  { slug: "weekly-membership-best-deal", name: "Weekly Membership", description: "৭ দিনের Weekly মেম্বারশিপ — Best Deals বিশেষ দাম।", category: "WEEKLY", diamonds: null, price: 140, stock: 2000, sortOrder: 41 },
  { slug: "25430-diamonds-best-deal", name: "25430 Diamonds", description: "২৫৪৩০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 25430, price: 12035, stock: 5, sortOrder: 42 },
  { slug: "1x-monthly-offer-best-deal", name: "1x Monthly Offer", description: "১টি Monthly মেম্বারশিপ — Best Deals বিশেষ অফার।", category: "MONTHLY", diamonds: null, price: 699, stock: 2000, sortOrder: 43 },
  { slug: "1240-diamonds-best-deal", name: "1240 Diamonds", description: "১২৪০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 1240, price: 619, stock: 915, sortOrder: 44 },
  { slug: "2060-diamonds-best-deal", name: "2060 Diamonds", description: "২০৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 2060, price: 850, stock: 899, sortOrder: 45 },
  { slug: "2560-diamonds-best-deal", name: "2560 Diamonds", description: "২৫৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 2560, price: 1019, stock: 947, sortOrder: 46 },
  { slug: "5060-diamonds-best-deal", name: "5060 Diamonds", description: "৫০৬০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 5060, price: 2520, stock: 988, sortOrder: 47 },
  { slug: "10120-diamonds-best-deal", name: "10120 Diamonds", description: "১০১২০টি Free Fire ডায়মন্ড — Best Deals বিশেষ দাম।", category: "DIAMOND", diamonds: 10120, price: 6518, stock: 9950, sortOrder: 48 },
  { slug: "2x-monthly-best-deal", name: "2x Monthly", description: "দুইটি Monthly মেম্বারশিপ একসাথে — Best Deals বিশেষ দাম।", category: "MONTHLY", diamonds: null, price: 1250, stock: 939, sortOrder: 49 },
  { slug: "monthly-plus-weekly-best-deal", name: "1x Monthly + 1x Weekly", description: "Monthly + Weekly মেম্বারশিপ — Best Deals বিশেষ দাম।", category: "MONTHLY", diamonds: null, price: 790, stock: 891, sortOrder: 50 },
];

async function main() {
  // 1) Best-Deals-only rows (full upsert — they do not exist yet).
  for (const p of BEST_DEALS) {
    await sql`
      INSERT INTO "Package" (id, slug, name, description, category, diamonds, price, "oldPrice", badge, stock, "bestDeal", "sortOrder", active, "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), ${p.slug}, ${p.name}, ${p.description}, ${p.category}, ${p.diamonds}, ${p.price}, NULL, NULL, ${p.stock}, true, ${p.sortOrder}, true, now(), now())
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        diamonds = EXCLUDED.diamonds,
        price = EXCLUDED.price,
        stock = EXCLUDED.stock,
        "bestDeal" = true,
        "sortOrder" = EXCLUDED."sortOrder",
        active = true,
        "updatedAt" = now()
    `;
    console.log(`upserted best-deal pack ${p.slug} — ৳${p.price} (stock ${p.stock})`);
  }

  // 2) Stock for the existing 38 packs (update only — never creates).
  let updated = 0;
  for (const [slug, stock] of Object.entries(STOCK)) {
    const rows = await sql`
      UPDATE "Package" SET stock = ${stock}, "updatedAt" = now()
      WHERE slug = ${slug}
      RETURNING slug
    `;
    if (rows.length === 0) {
      console.log(`WARNING: pack not found in DB, stock not set: ${slug}`);
    } else {
      updated += 1;
    }
  }
  console.log(`Stock set for ${updated} existing packs.`);

  // 3) HOT badge on the 25000 First-Time Offer pack.
  await sql`
    UPDATE "Package" SET badge = '🔥 HOT', "updatedAt" = now()
    WHERE slug = 'first-time-offer-25000-diamonds'
  `;

  const [{ count }] = await sql`SELECT count(*)::int AS count FROM "Package" WHERE active = true`;
  const [{ bestDealCount }] = await sql`SELECT count(*)::int AS "bestDealCount" FROM "Package" WHERE active = true AND "bestDeal" = true`;
  console.log(`Done. Active packs now: ${count} (expected 48), best-deal rows: ${bestDealCount} (expected 10).`);
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
