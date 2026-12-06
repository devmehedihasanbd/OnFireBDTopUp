import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import OrderForm from "@/components/OrderForm";
import CategoryTopupForm from "@/components/CategoryTopupForm";
import PackCard from "@/components/PackCard";
import {
  AI_TOOLS,
  getPackageBySlug,
  getActivePackages,
  CATEGORY_PAGES,
  packsForCategoryPage,
  type Pack,
} from "@/lib/packages";
import { getSettings } from "@/lib/settings";
import { formatTaka } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { getWalletBalance } from "@/lib/wallet";

/**
 * Top-up pages — one page per category: a package selector listing
 * the category's packs, then the 3-step flow (Select Package →
 * Account Info → Payment Method). The old per-pack URLs
 * (/topup/25-diamonds etc.) keep working unchanged.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const def = CATEGORY_PAGES[slug];
  if (def) {
    return {
      title: `${def.title} — On Fire Free Fire Top-Up`,
      description: `${def.description} On Fire (onfirebdtopup.com)।`,
      alternates: { canonical: `https://onfirebdtopup.com/topup/${slug}` },
      openGraph: {
        title: `${def.title} — On Fire`,
        description: def.description,
        url: `https://onfirebdtopup.com/topup/${slug}`,
        siteName: "On Fire",
        type: "website",
      },
    };
  }
  const pack = await getPackageBySlug(slug);
  if (!pack) {
    return { title: "প্যাক পাওয়া যায়নি — On Fire" };
  }
  const price =
    pack.active && pack.price > 0
      ? `মাত্র ${formatTaka(pack.price)}`
      : "শীঘ্রই আসছে";
  const how =
    pack.category === "AI"
      ? "ইমেইল ঠিকানা দিলেই হবে — অ্যাকসেস ইমেইলে পাঠানো হবে।"
      : "শুধু Free Fire UID দিন — পাসওয়ার্ড লাগবে না।";
  return {
    title: `${pack.name} — ${price} | On Fire Free Fire Top-Up`,
    description: `${pack.name} ${price}-এ কিনুন। ${how} bKash, Nagad ও Rocket-এ পেমেন্ট। On Fire (onfirebdtopup.com)।`,
    alternates: { canonical: `https://onfirebdtopup.com/topup/${pack.slug}` },
    openGraph: {
      title: `${pack.name} — On Fire`,
      description: `${pack.name} ${price}-এ কিনুন। ${how}`,
      url: `https://onfirebdtopup.com/topup/${pack.slug}`,
      siteName: "On Fire",
      type: "website",
    },
  };
}

/**
 * Order rules shown under every top-up form — original Bengali copy
 * covering the same points the reference shows per product: Bangladesh
 * server only, correct UID is the buyer's responsibility, Send Money
 * only (no mobile recharge), delivery time, and reporting window.
 */
const COMMON_RULES: string[] = [
  "শুধুমাত্র Bangladesh সার্ভারের আইডিতে টপ-আপ হবে — অন্য সার্ভারের Player ID/UID দিয়ে অর্ডার করবেন না।",
  "Player ID/UID ভুল দিলে ডায়মন্ড না পৌঁছালে তার দায় আমাদের নয় — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।",
  "পেমেন্ট শুধু Send Money-তে করতে হবে — মোবাইল রিচার্জ গ্রহণযোগ্য নয়। রিচার্জ করে ফেললে সহায়তা করা সম্ভব হবে না।",
  "পেমেন্ট যাচাই শেষে সাধারণত ১–১০ মিনিটের মধ্যে ডেলিভারি হয়; কোনো সমস্যা হলে সর্বোচ্চ ২৪ ঘণ্টা সময় লাগতে পারে।",
  "কোনো সমস্যা হলে ৩ দিনের মধ্যে অর্ডার নম্বরসহ সাপোর্টে জানান। অর্ডার বাতিল হলে কারণ অর্ডার হিস্টোরিতে দেখা যায়।",
];

/* The reference's own related-item lists. Most categories point to
 * related categories on the reference; the two overrides below are
 * reference-exact: the First-Time Offer page shows Best Deals only,
 * and the Best Deals page shows First Time Offer only. */
const RELATED_OVERRIDES: Record<string, string[]> = {
  "first-time-offer": ["best-deals"],
  "best-deals": ["first-time-offer"],
};

/* Level Up Pass per-level rewards (reference-exact) — each level is
 * ordered separately; one order does NOT give all levels' diamonds. */
const LEVEL_UP_TABLE = [
  { level: "Level 6", diamonds: 120, tickets: "3🎟️" },
  { level: "Level 10", diamonds: 200, tickets: "3🎟️" },
  { level: "Level 15", diamonds: 200, tickets: "3🎟️" },
  { level: "Level 20", diamonds: 200, tickets: "3🎟️" },
  { level: "Level 25", diamonds: 200, tickets: "3🎟️" },
  { level: "Level 30", diamonds: 350, tickets: "5🎟️" },
];
const LEVEL_UP_TOTAL = LEVEL_UP_TABLE.reduce((n, row) => n + row.diamonds, 0);

const CATEGORY_RULES: Partial<Record<Pack["category"], string[]>> = {
  LIKE: [
    "FF Like আপনার Free Fire প্রোফাইলে যাবে — এটি ডায়মন্ড নয়, ডায়মন্ডের মতো খরচ করা যাবে না।",
    "দিনের প্যাকেজের মেয়াদ শেষ হলে লাইক আসা বন্ধ হয়ে যাবে — মেয়াদ বাড়াতে আবার অর্ডার করতে হবে।",
    "ভুল UID দিলে লাইক অন্য অ্যাকাউন্টে গেলে তার দায় আমাদের নয় — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।",
  ],
  PASS: [
    "শুধুমাত্র Bangladesh সার্ভার এর মধ্যে নিতে পারবেন।",
    "যারা আগে ৩০ লেভেল পর্যন্ত ৮০০ ডায়মন্ড এর Level Up Pass নিয়েছেন, তারা আর নিতে পারবেন না।",
    "একটা আইডিতে একবারই নিতে পারবেন, একবার নেওয়া হলে, ভবিষ্যতে সেই একই আইডিতে আর নিতে পারবেন না।",
    "নতুন Level Up Pass প্রত্যেক লেভেলের (LV.6, 10, 15, 20, 25, 30) জন্য আলাদা করে অর্ডার করতে হবে। আগের মতো একটা অর্ডার করে, সবগুলো লেভেলের জন্য ডায়মন্ড পাবেন না।",
    "আপনার আইডির লেভেল বেশি হলে কম লেভেল এর জন্য অর্ডার করা যাবে যদি আগে সেটা না নেওয়া হয়ে থাকে। কিন্তু, আইডির লেভেল কম হলে বেশি লেভেল এর জন্য আগে থেকেই অর্ডার করতে পারবেন না। লেভেল বাড়লে সেটা অর্ডার করতে পারবেন। উদাহরণঃ যদি আইডি লেভেল 9 থাকে, তাহলে 6 লেভেলের লেভেল আপ পাস না নিয়ে থাকলে সেটা অর্ডার করতে পারেন, কিন্তু 10 লেভেলের জন্য অর্ডার করা যাবে না। 10 Level এ যাওয়ার পরেই সেটা অর্ডার করা যাবে।",
  ],
  OFFER: [
    "এই অফারটি শুধুমাত্র প্রথমবার কেনাকাটা করা ইউজারদের জন্য।",
    "একটি Free Fire UID দিয়ে এই অফারটি মাত্র একবার নেওয়া যাবে।",
    "একই UID দিয়ে দ্বিতীয়বার অর্ডার করা যাবে না।",
    "UID সঠিকভাবে দেওয়া জরুরি; ভুল UID-এর কারণে ডায়মন্ড না পৌঁছালে দায় প্রতিষ্ঠানের নয়।",
    "ডেলিভারি সময় সাধারণত ৫–৩০ মিনিট (সর্বোচ্চ ২৪ ঘণ্টা)।",
    "যেকোনো সমস্যায় সাপোর্টে যোগাযোগ করুন।",
  ],
};

/** AI packs are delivered by email, so they get their own rule list
 *  (no UID/diamond rules) instead of the common rules. */
const AI_RULES: string[] = [
  "পেমেন্টের পর AI টুলের অ্যাকসেস আপনার ইমেইলে পাঠানো হবে — অ্যাকসেস পেতে ইমেইলের ইনবক্স (আর স্প্যাম ফোল্ডারটাও) দেখুন।",
  "অ্যাকসেস ৩০ দিনের জন্য — মেয়াদ শেষ হলে আবার কিনে নবায়ন করতে হবে।",
  "ভুল ইমেইল দিলে অ্যাকসেস অন্য ঠিকানায় গেলে তার দায় আমাদের নয় — অর্ডারের আগে ইমেইল ভালো করে মিলিয়ে নিন।",
  "পেমেন্ট শুধু Send Money-তে করতে হবে — মোবাইল রিচার্জ গ্রহণযোগ্য নয়। রিচার্জ করে ফেললে সহায়তা করা সম্ভব হবে না।",
  "কোনো সমস্যা হলে ৩ দিনের মধ্যে অর্ডার নম্বরসহ সাপোর্টে জানান। অর্ডার বাতিল হলে কারণ অর্ডার হিস্টোরিতে দেখা যায়।",
];

function rulesForCategory(category: Pack["category"]): string[] {
  if (category === "AI") return AI_RULES;
  return [...COMMON_RULES, ...(CATEGORY_RULES[category] ?? [])];
}

export default async function TopupPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ package?: string }>;
}) {
  const { slug } = await params;
  const { package: preselect } = await searchParams;

  const [settings, customer, allPacks] = await Promise.all([
    getSettings(),
    getCurrentCustomer(),
    getActivePackages(),
  ]);

  // Wallet balance for the checkout payment choice (0 for guests —
  // the wallet option is only offered to logged-in customers).
  const db = getDb();
  const walletBalance =
    customer && db ? await getWalletBalance(db, customer.id) : 0;

  /* ---------------- Category page ---------------- */
  const def = CATEGORY_PAGES[slug];
  if (def) {
    const packs = packsForCategoryPage(def, allPacks);
    if (packs.length === 0) notFound();

    const category = packs[0].category;
    const rules = rulesForCategory(category);
    const overrideKeys = RELATED_OVERRIDES[slug];
    const otherCategories = overrideKeys
      ? overrideKeys
          .map((key) => [key, CATEGORY_PAGES[key]] as const)
          .filter(([, other]) => other)
      : Object.entries(CATEGORY_PAGES).filter(([key]) => key !== slug);

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link
          href="/#topup"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          ← সব ক্যাটাগরি দেখুন
        </Link>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100">
            <Image
              src={def.image}
              alt={def.title}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
          <div className="p-5">
            <h1 className="font-title text-2xl font-normal text-slate-900">{def.title}</h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {def.description}
            </p>
            <p className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-600">
                💎 Game Top Up
              </span>
              <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-600">
                ⚡ Instant
              </span>
            </p>
            <p className="mt-2 text-xs font-semibold text-emerald-600">
              ⚡ দ্রুত ডেলিভারি · পাসওয়ার্ড লাগবে না
            </p>
          </div>
        </div>

        <div className="mt-6">
          <CategoryTopupForm
            packs={packs}
            initialSlug={preselect}
            settings={settings}
            customerPhone={customer?.phone ?? null}
            isLoggedIn={!!customer}
            walletBalance={walletBalance}
            uidWarning={
              slug === "first-time-offer"
                ? "এই অফারটি একটি Player ID / UID দিয়ে শুধুমাত্র একবারই নেওয়া যাবে।"
                : undefined
            }
          />
        </div>

        {/* AI Premium: the full list of 20 tools in the pack. */}
        {category === "AI" && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-black text-slate-900">
              AI Premium Pack — ২০টি AI টুল
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              একটি প্যাকে ৩০ দিনের জন্য নিচের সবগুলো টুলের অ্যাকসেস থাকবে।
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {AI_TOOLS.map((tool) => (
                <li
                  key={tool}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700"
                >
                  ✨ {tool}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Level Up Pass: per-level diamond + ticket table. */}
        {slug === "level-up-pass" && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-black text-slate-900">
              Level Up Pass — প্রতি লেভেলের পুরস্কার
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              প্রত্যেক লেভেলের জন্য আলাদা করে অর্ডার করতে হবে — একটি অর্ডারে
              সব লেভেলের ডায়মন্ড পাওয়া যাবে না।
            </p>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-2 font-bold">লেভেল</th>
                  <th className="py-2 pr-2 font-bold">ডায়মন্ড</th>
                  <th className="py-2 font-bold">টিকিট</th>
                </tr>
              </thead>
              <tbody>
                {LEVEL_UP_TABLE.map((row) => (
                  <tr key={row.level} className="border-b border-slate-100">
                    <td className="py-2 pr-2 font-bold text-slate-900">
                      {row.level}
                    </td>
                    <td className="py-2 pr-2 text-slate-700">
                      💎 {row.diamonds} Diamond
                    </td>
                    <td className="py-2 text-slate-700">{row.tickets}</td>
                  </tr>
                ))}
                <tr className="font-black">
                  <td className="py-2 pr-2 text-slate-900">TOTAL</td>
                  <td className="py-2 pr-2 text-brand-600">
                    💎 {LEVEL_UP_TOTAL} Diamond
                  </td>
                  <td className="py-2 text-slate-700" />
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-900">
            {slug === "first-time-offer"
              ? "First Time Offer – নিয়মাবলী"
              : "অর্ডারের নিয়মাবলি"}
          </h2>
          {slug === "first-time-offer" && (
            <p className="mt-1 text-sm text-slate-500">Terms & Conditions</p>
          )}
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-black text-slate-900">
            আপনিও পছন্দ করতে পারেন
          </h2>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {otherCategories.slice(0, 4).map(([key, other]) => (
              <Link key={key} href={`/topup/${key}`} className="group block">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition group-hover:border-brand-300">
                  <Image
                    src={other.image}
                    alt={other.title}
                    fill
                    unoptimized
                    loading="lazy"
                    className="object-cover"
                    sizes="180px"
                  />
                </div>
                <p className="mt-1.5 text-center text-xs font-bold text-slate-900">
                  {other.title}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <p className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-500 shadow-sm">
          সতর্কতা: আমরা কখনো আপনার Free Fire বা Facebook/Google পাসওয়ার্ড
          চাইবো না। শুধু UID দিয়েই টপ-আপ হয়। ভুল UID দিলে ডায়মন্ড অন্য
          অ্যাকাউন্টে চলে যেতে পারে — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।
        </p>
      </div>
    );
  }

  /* ---------------- Per-pack page (kept working as before) ---------------- */
  const pack = await getPackageBySlug(slug);
  if (!pack || !pack.active) notFound();
  // Out of stock: show the state instead of the order form — the
  // buyer must not fill UID/phone/TrxID only to fail at submit
  // (the server still rejects stock-0 orders as a backstop).
  const packOutOfStock = pack.stock <= 0;

  // Related packs: same category first, then the rest (never itself).
  const related = [
    ...allPacks.filter((p) => p.slug !== pack.slug && p.category === pack.category),
    ...allPacks.filter((p) => p.slug !== pack.slug && p.category !== pack.category),
  ].slice(0, 3);

  const rules = rulesForCategory(pack.category);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/#topup"
        className="text-sm font-medium text-brand-600 hover:underline"
      >
        ← সব ক্যাটাগরি দেখুন
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {pack.badge && (
              <span className="mb-2 inline-block rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {pack.badge}
              </span>
            )}
            <h1 className="text-2xl font-black text-slate-900">{pack.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{pack.description}</p>
            {pack.diamonds && (
              <p className="mt-2 text-sm font-bold text-sky-600">
                💎 {pack.diamonds.toLocaleString("en-IN")} Diamonds
              </p>
            )}
            {pack.category === "LIKE" && (
              <p className="mt-2 text-sm font-bold text-rose-500">
                ❤️ প্রোফাইল লাইক — এটি ডায়মন্ড নয়
              </p>
            )}
            {pack.category === "AI" && (
              <p className="mt-2 text-sm font-bold text-amber-600">
                🤖 ২০টি AI টুল · ৩০ দিনের অ্যাকসেস — ইমেইলে পাঠানো হবে
              </p>
            )}
            <p className="mt-2 text-xs font-semibold text-emerald-600">
              ⚡ দ্রুত ডেলিভারি · পাসওয়ার্ড লাগবে না
            </p>
          </div>
          <div className="text-right">
            {pack.oldPrice && (
              <p className="text-sm text-slate-400 line-through">
                {formatTaka(pack.oldPrice)}
              </p>
            )}
            <p className="text-3xl font-black text-brand-600">
              {formatTaka(pack.price)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-900">অর্ডারের তথ্য দিন</h2>
        <div className="mt-4">
          {packOutOfStock ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
              <p className="text-lg font-black text-slate-900">স্টক নেই</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                {pack.name} এখন স্টক শেষ — নতুন স্টক এলে আবার অর্ডার করা
                যাবে।
              </p>
              <Link
                href="/#topup"
                className="mt-4 inline-block rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
              >
                অন্য প্যাকেজ দেখুন
              </Link>
            </div>
          ) : (
            <OrderForm
              pack={pack}
              settings={settings}
              customerPhone={customer?.phone ?? null}
              isLoggedIn={!!customer}
              walletBalance={walletBalance}
              uidWarning={
                pack.category === "OFFER"
                  ? "এই অফারটি একটি Player ID / UID দিয়ে শুধুমাত্র একবারই নেওয়া যাবে।"
                  : undefined
              }
            />
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-900">
          {pack.category === "OFFER"
            ? "First Time Offer – নিয়মাবলী"
            : "অর্ডারের নিয়মাবলি"}
        </h2>
        {pack.category === "OFFER" && (
          <p className="mt-1 text-sm text-slate-500">Terms & Conditions</p>
        )}
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      {related.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-black text-slate-900">
            আপনিও পছন্দ করতে পারেন
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {related.map((p) => (
              <PackCard key={p.slug} pack={p} />
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-500 shadow-sm">
        {pack.category === "AI"
          ? "সতর্কতা: আমরা কখনো আপনার Free Fire, Facebook/Google বা AI টুলের পাসওয়ার্ড চাইবো না। অ্যাকসেস শুধু আপনার দেওয়া ইমেইলেই পাঠানো হয় — ভুল ইমেইল দিলে অ্যাকসেস অন্য ঠিকানায় চলে যেতে পারে, অর্ডারের আগে ইমেইল মিলিয়ে নিন।"
          : "সতর্কতা: আমরা কখনো আপনার Free Fire বা Facebook/Google পাসওয়ার্ড চাইবো না। শুধু UID দিয়েই টপ-আপ হয়। ভুল UID দিলে ডায়মন্ড অন্য অ্যাকাউন্টে চলে যেতে পারে — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।"}
      </p>
    </div>
  );
}
