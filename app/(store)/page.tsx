import Link from "next/link";
import PackCard from "@/components/PackCard";
import FlameMark from "@/components/FlameMark";
import {
  getActivePackages,
  getComingSoonPackages,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type Pack,
} from "@/lib/packages";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS } from "@/lib/orders";

function HowItWorksStep({
  num,
  title,
  text,
}: {
  num: string;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-sm font-black text-white">
        {num}
      </span>
      <h3 className="mt-3 font-bold text-white">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-400">{text}</p>
    </div>
  );
}

export default async function HomePage() {
  const [packs, settings, comingSoon] = await Promise.all([
    getActivePackages(),
    getSettings(),
    getComingSoonPackages(),
  ]);

  // Recent COMPLETED orders only — real data from the database.
  // Nothing is shown until real orders exist (no invented activity).
  const db = getDb();
  let recentOrders: {
    orderNumber: string;
    packageName: string;
    price: number;
    createdAt: Date;
  }[] = [];
  if (db) {
    try {
      recentOrders = await db.topUpOrder.findMany({
        where: { status: "COMPLETED" },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          orderNumber: true,
          packageName: true,
          price: true,
          createdAt: true,
        },
      });
    } catch {
      recentOrders = [];
    }
  }

  // Best deals: diamond packs with the lowest price per diamond.
  const diamondPacks = packs.filter(
    (p) => p.category === "DIAMOND" && p.diamonds && p.diamonds > 0
  );
  const bestDeals = [...diamondPacks]
    .sort((a, b) => a.price / (a.diamonds ?? 1) - b.price / (b.diamonds ?? 1))
    .slice(0, 3);

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    label: CATEGORY_LABELS[cat],
    packs: packs.filter((p) => p.category === cat),
  })).filter((g) => g.packs.length > 0);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(600px 300px at 20% 0%, rgba(249,115,22,0.22), transparent 60%), radial-gradient(500px 260px at 85% 10%, rgba(251,191,36,0.12), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-12 md:pt-16">
          <div className="animate-hero-copy max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300">
              <FlameMark className="h-4 w-4" />
              Free Fire Diamond Top-Up · বাংলাদেশ
            </span>
            <h1 className="mt-4 text-4xl font-black leading-tight text-white md:text-6xl">
              {settings.storeName}
              <span className="text-orange-500">.</span>
              <span className="mt-1 block bg-gradient-to-r from-amber-300 via-orange-400 to-orange-600 bg-clip-text text-transparent">
                ডায়মন্ড পৌঁছে যাবে
                <br />
                কয়েক মিনিটে
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-300 md:text-lg">
              শুধু আপনার Free Fire UID দিন — পাসওয়ার্ড কখনো লাগবে না।
              bKash, Nagad অথবা Rocket-এ পেমেন্ট করে ট্রানজাকশন আইডি দিন,
              ডায়মন্ড চলে যাবে আপনার অ্যাকাউন্টে।
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#packs"
                className="rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:bg-orange-600"
              >
                প্যাক দেখুন
              </a>
              <Link
                href="/page/tutorials"
                className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                কীভাবে অর্ডার করবেন?
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-400">
              <span>✓ পাসওয়ার্ড লাগে না</span>
              <span>✓ UID দিয়েই টপ-আপ</span>
              <span>✓ দ্রুত ডেলিভারি</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Best deals (computed from real prices) ---------- */}
      {bestDeals.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-2">
          <h2 className="text-lg font-black text-white">
            🔥 সেরা ডিল <span className="text-sm font-medium text-stone-400">— প্রতি ডায়মন্ডে সবচেয়ে কম দাম</span>
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {bestDeals.map((p: Pack) => (
              <PackCard key={p.slug} pack={p} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Pack grid ---------- */}
      <section id="packs" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
        <h2 className="text-2xl font-black text-white">টপ-আপ প্যাক</h2>
        <p className="mt-1 text-sm text-stone-400">
          প্যাক বেছে নিন, UID দিন, পেমেন্ট করুন — ব্যাস।
        </p>

        {/* Category quick nav */}
        {grouped.length > 1 && (
          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
            {grouped.map((group) => (
              <a
                key={group.category}
                href={`#cat-${group.category.toLowerCase()}`}
                className="shrink-0 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-bold text-orange-300 transition hover:bg-orange-500/20"
              >
                {group.label}
              </a>
            ))}
          </div>
        )}

        {grouped.map((group) => (
          <div
            key={group.category}
            id={`cat-${group.category.toLowerCase()}`}
            className="mt-8 scroll-mt-28"
          >
            <h3 className="flex items-center gap-2 text-lg font-bold text-orange-400">
              <span className="h-px w-6 bg-orange-500/60" />
              {group.label}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.packs.map((pack) => (
                <PackCard key={pack.slug} pack={pack} />
              ))}
            </div>
          </div>
        ))}

        {packs.length === 0 && (
          <p className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-6 text-center text-stone-400">
            এখনো কোনো প্যাক চালু হয়নি — শীঘ্রই আসছে।
          </p>
        )}
      </section>

      {/* ---------- Coming soon (inactive placeholders, not orderable) ---------- */}
      {comingSoon.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="text-2xl font-black text-white">শীঘ্রই আসছে</h2>
          <p className="mt-1 text-sm text-stone-400">
            এই প্যাকগুলোর দাম এখনো ঠিক হয়নি — চালু হলেই এখানে দেখা যাবে।
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {comingSoon.map((pack) => (
              <div
                key={pack.slug}
                className="relative flex flex-col rounded-2xl border border-dashed border-white/15 bg-stone-900/40 p-4 opacity-80"
              >
                <span className="absolute right-3 top-3 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-stone-300">
                  শীঘ্রই আসছে
                </span>
                <h3 className="font-bold text-white">{pack.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-400">
                  {pack.description}
                </p>
                <p className="mt-4 text-sm font-bold text-stone-400">
                  দাম শীঘ্রই ঘোষণা করা হবে
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="text-2xl font-black text-white">কীভাবে কাজ করে?</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <HowItWorksStep
            num="১"
            title="প্যাক বেছে নিন"
            text="ডায়মন্ড প্যাক, FF Like, Weekly বা Monthly মেম্বারশিপ — যেটা দরকার সেটা বেছে নিন।"
          />
          <HowItWorksStep
            num="২"
            title="UID দিন"
            text="আপনার Free Fire UID (প্রোফাইলে দেখা ৮–১০ সংখ্যার আইডি) দিন। পাসওয়ার্ড কখনো চাওয়া হয় না — কেউ চাইলে সেটা স্ক্যাম।"
          />
          <HowItWorksStep
            num="৩"
            title="পেমেন্ট করুন"
            text="bKash, Nagad বা Rocket-এ টাকা পাঠিয়ে ট্রানজাকশন আইডি দিন। যাচাই শেষে ডায়মন্ড পৌঁছে যাবে আপনার অ্যাকাউন্টে।"
          />
        </div>
      </section>

      {/* ---------- Recent completed orders (real only) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="text-2xl font-black text-white">সাম্প্রতিক সম্পন্ন অর্ডার</h2>
        {recentOrders.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-white/15 bg-stone-900/40 p-6 text-center text-sm text-stone-400">
            এখনো কোনো সম্পন্ন অর্ডার নেই — প্রথম অর্ডারটি সম্পন্ন হলেই এখানে
            দেখা যাবে।
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-stone-900/60">
            {recentOrders.map((o) => (
              <li
                key={o.orderNumber}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <span className="font-mono font-bold text-stone-200">
                  {o.orderNumber}
                </span>
                <span className="text-stone-300">{o.packageName}</span>
                <span className="font-bold text-orange-400">{formatTaka(o.price)}</span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  {ORDER_STATUS_LABELS.COMPLETED}
                </span>
                <span className="text-xs text-stone-500">
                  {formatDateTime(o.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Support note ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="rounded-2xl border border-orange-500/25 bg-gradient-to-r from-orange-500/10 to-amber-500/5 p-6">
          <h2 className="text-lg font-black text-white">সাহায্য দরকার?</h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-300">
            অর্ডার নিয়ে কোনো সমস্যা হলে{" "}
            <Link href="/page/contact-us" className="font-bold text-orange-400 hover:underline">
              যোগাযোগ পাতায়
            </Link>{" "}
            যান অথবা{" "}
            <Link href="/track" className="font-bold text-orange-400 hover:underline">
              অর্ডার ট্র্যাক করুন
            </Link>
            । ডায়মন্ড পেতে আপনার UID সঠিকভাবে দেওয়া সবচেয়ে জরুরি।
          </p>
        </div>
      </section>
    </div>
  );
}
