import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import OrderForm from "@/components/OrderForm";
import CategoryTopupForm from "@/components/CategoryTopupForm";
import PackCard from "@/components/PackCard";
import {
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
 * Top-up pages — one page per category (like the reference
 * chortopup.net/topup/*): a package selector listing the category's
 * packs, then the 3-step flow (Select Package → Account Info →
 * Payment Method). The old per-pack URLs (/topup/25-diamonds etc.)
 * keep working unchanged.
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

const CATEGORY_RULES: Partial<Record<Pack["category"], string[]>> = {
  LIKE: [
    "FF Like আপনার Free Fire প্রোফাইলে যাবে — এটি ডায়মন্ড নয়, ডায়মন্ডের মতো খরচ করা যাবে না।",
    "দিনের প্যাকেজের মেয়াদ শেষ হলে লাইক আসা বন্ধ হয়ে যাবে — মেয়াদ বাড়াতে আবার অর্ডার করতে হবে।",
    "ভুল UID দিলে লাইক অন্য অ্যাকাউন্টে গেলে তার দায় আমাদের নয় — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।",
  ],
  PASS: [
    "Level Up Pass শুধু একবারই নেওয়া যায় — একই আইডিতে দ্বিতীয়বার নেওয়া যাবে না।",
    "প্রত্যেক লেভেলের (৬, ১০, ১৫, ২০, ২৫, ৩০) জন্য আলাদা করে অর্ডার করতে হবে।",
    "আইডির লেভেল যতটুকু, ততটুকু লেভেলের পাসই অর্ডার করা যাবে — বেশি লেভেলের পাস লেভেল বাড়ার পর নিতে পারবেন।",
  ],
  OFFER: [
    "এই অফারটি শুধুমাত্র প্রথমবার কেনাকাটা করা কাস্টমারদের জন্য।",
    "একটি Free Fire UID দিয়ে এই অফারটি মাত্র একবার নেওয়া যাবে।",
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
    const otherCategories = Object.entries(CATEGORY_PAGES).filter(
      ([key]) => key !== slug
    );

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
          />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-900">
            অর্ডারের নিয়মাবলি
          </h2>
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
          <OrderForm
            pack={pack}
            settings={settings}
            customerPhone={customer?.phone ?? null}
            isLoggedIn={!!customer}
            walletBalance={walletBalance}
          />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-900">অর্ডারের নিয়মাবলি</h2>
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
