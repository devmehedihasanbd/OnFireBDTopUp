/**
 * Apply the 2026-11-30 pack updates to the LIVE On Fire database —
 * the 12 missing denominations, at the exact prices of the reference
 * UID / Weekly & Monthly pages.
 *
 * PACKS ONLY — this script does NOT touch any contact or payment
 * settings. Those stay empty until the owner fills in his own
 * details from /admin (settings + payments pages).
 *
 * DO NOT RUN blindly: this writes to the live store database.
 * Run it once, from the repo root, with the DATABASE_URL in the
 * environment — e.g.:
 *
 *   DATABASE_URL='postgres://...' node scripts/apply-new-packs-and-contact.mjs
 *
 * The script NEVER prints the DATABASE_URL. It is idempotent
 * (upserts by slug) — safe to re-run.
 *
 * It does NOT set any pack's oldPrice (flash-sale prices) — those
 * stay unset until the owner configures a sale from /admin.
 */

import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set — refusing to run.");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

/* The 12 missing packs, at the exact reference prices. */
const PACKS = [
  { slug: "50-diamonds", name: "50 Diamonds", description: "৫০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 50, price: 36, sortOrder: 29 },
  { slug: "115-diamonds", name: "115 Diamonds", description: "১১৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 115, price: 79, sortOrder: 30 },
  { slug: "240-diamonds", name: "240 Diamonds", description: "২৪০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 240, price: 148, sortOrder: 31 },
  { slug: "355-diamonds", name: "355 Diamonds", description: "৩৫৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 355, price: 210, sortOrder: 32 },
  { slug: "505-diamonds", name: "505 Diamonds", description: "৫০৫টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 505, price: 290, sortOrder: 33 },
  { slug: "610-diamonds", name: "610 Diamonds", description: "৬১০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 610, price: 360, sortOrder: 34 },
  { slug: "1090-diamonds", name: "1090 Diamonds", description: "১০৯০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 1090, price: 610, sortOrder: 35 },
  { slug: "2530-diamonds", name: "2530 Diamonds", description: "২৫৩০টি Free Fire ডায়মন্ড — আপনার UID-তে সরাসরি পাঠানো হবে।", category: "DIAMOND", diamonds: 2530, price: 1410, sortOrder: 36 },
  { slug: "weekly-membership", name: "Weekly Membership", description: "৭ দিনের Weekly মেম্বারশিপ — প্রতিদিন ডায়মন্ড ও পুরস্কার।", category: "WEEKLY", diamonds: null, price: 150, sortOrder: 37 },
  /* --- Weekly & Monthly page packs --- */
  { slug: "1x-weekly", name: "1x Weekly", description: "১টি Weekly মেম্বারশিপ — ৭ দিনের সুবিধা।", category: "WEEKLY", diamonds: null, price: 145, sortOrder: 38 },
  { slug: "2x-monthly", name: "2x Monthly", description: "দুইটি Monthly মেম্বারশিপ একসাথে — ৬০ দিনের সুবিধা।", category: "MONTHLY", diamonds: null, price: 1440, sortOrder: 39 },
  { slug: "2x-weekly-2x-monthly", name: "2x Weekly + 2x Monthly", description: "দুইটি Weekly + দুইটি Monthly মেম্বারশিপ একসাথে — সেরা কম্বো।", category: "MONTHLY", diamonds: null, price: 1700, sortOrder: 40 },
];

async function main() {
  for (const p of PACKS) {
    await sql`
      INSERT INTO "Package" (id, slug, name, description, category, diamonds, price, "oldPrice", badge, "sortOrder", active, "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), ${p.slug}, ${p.name}, ${p.description}, ${p.category}, ${p.diamonds}, ${p.price}, NULL, NULL, ${p.sortOrder}, true, now(), now())
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        diamonds = EXCLUDED.diamonds,
        price = EXCLUDED.price,
        "sortOrder" = EXCLUDED."sortOrder",
        active = true,
        "updatedAt" = now()
    `;
    console.log(`upserted pack ${p.slug} — ৳${p.price}`);
  }

  const [{ count }] = await sql`SELECT count(*)::int AS count FROM "Package" WHERE active = true`;
  console.log(`Done. Active packs now: ${count} (was 26, expected 38).`);
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
