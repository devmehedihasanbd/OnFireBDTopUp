import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import OrderForm from "@/components/OrderForm";
import PackCard from "@/components/PackCard";
import {
  getPackageBySlug,
  getActivePackages,
  type Pack,
} from "@/lib/packages";
import { getSettings } from "@/lib/settings";
import { formatTaka } from "@/lib/orders";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { getWalletBalance } from "@/lib/wallet";

/** Per-pack SEO title/description (reference pages have none of our
 *  branding — these are original). */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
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

export default async function TopupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pack = await getPackageBySlug(slug);
  if (!pack || !pack.active) notFound();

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

  // Related packs: same category first, then the rest (never itself).
  const related = [
    ...allPacks.filter((p) => p.slug !== pack.slug && p.category === pack.category),
    ...allPacks.filter((p) => p.slug !== pack.slug && p.category !== pack.category),
  ].slice(0, 3);

  const rules =
    pack.category === "AI"
      ? AI_RULES
      : [...COMMON_RULES, ...(CATEGORY_RULES[pack.category] ?? [])];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/#packs" className="text-sm font-medium text-orange-400 hover:underline">
        ← সব প্যাক দেখুন
      </Link>

      <div className="mt-4 rounded-2xl border border-white/10 bg-gradient-to-b from-stone-900 to-stone-950 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {pack.badge && (
              <span className="mb-2 inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {pack.badge}
              </span>
            )}
            <h1 className="text-2xl font-black text-white">{pack.name}</h1>
            <p className="mt-1 text-sm text-stone-400">{pack.description}</p>
            {pack.diamonds && (
              <p className="mt-2 text-sm font-bold text-sky-300">
                💎 {pack.diamonds.toLocaleString("en-IN")} Diamonds
              </p>
            )}
            {pack.category === "LIKE" && (
              <p className="mt-2 text-sm font-bold text-rose-300">
                ❤️ প্রোফাইল লাইক — এটি ডায়মন্ড নয়
              </p>
            )}
            {pack.category === "AI" && (
              <p className="mt-2 text-sm font-bold text-amber-300">
                🤖 ২০টি AI টুল · ৩০ দিনের অ্যাকসেস — ইমেইলে পাঠানো হবে
              </p>
            )}
            <p className="mt-2 text-xs font-semibold text-emerald-300">
              ⚡ দ্রুত ডেলিভারি · পাসওয়ার্ড লাগবে না
            </p>
          </div>
          <div className="text-right">
            {pack.oldPrice && (
              <p className="text-sm text-stone-500 line-through">
                {formatTaka(pack.oldPrice)}
              </p>
            )}
            <p className="text-3xl font-black text-orange-400">{formatTaka(pack.price)}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-6">
        <h2 className="text-lg font-black text-white">অর্ডারের তথ্য দিন</h2>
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

      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-6">
        <h2 className="text-lg font-black text-white">অর্ডারের নিয়মাবলি</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-300">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      {related.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-black text-white">আপনিও পছন্দ করতে পারেন</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {related.map((p) => (
              <PackCard key={p.slug} pack={p} />
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 rounded-xl border border-white/10 bg-stone-900/40 p-4 text-xs leading-relaxed text-stone-500">
        {pack.category === "AI"
          ? "সতর্কতা: আমরা কখনো আপনার Free Fire, Facebook/Google বা AI টুলের পাসওয়ার্ড চাইবো না। অ্যাকসেস শুধু আপনার দেওয়া ইমেইলেই পাঠানো হয় — ভুল ইমেইল দিলে অ্যাকসেস অন্য ঠিকানায় চলে যেতে পারে, অর্ডারের আগে ইমেইল মিলিয়ে নিন।"
          : "সতর্কতা: আমরা কখনো আপনার Free Fire বা Facebook/Google পাসওয়ার্ড চাইবো না। শুধু UID দিয়েই টপ-আপ হয়। ভুল UID দিলে ডায়মন্ড অন্য অ্যাকাউন্টে চলে যেতে পারে — অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।"}
      </p>
    </div>
  );
}
