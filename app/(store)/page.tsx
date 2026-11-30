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

/* ---------- Small inline glyphs (same style as PackCard's glyphs) ---------- */

function DiamondGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 3h10l3 5-8 13L4 8l3-5Z"
        fill="#7dd3fc"
        stroke="#e0f2fe"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M4 8h16M12 3 9 8l3 13 3-13-3-5Z" stroke="#0369a1" strokeWidth="0.8" />
    </svg>
  );
}

function TicketGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3Z"
        fill="#fbbf24"
        stroke="#f59e0b"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" stroke="#fdba74" strokeWidth="1.6" />
      <path d="M3.5 10h17M8 3v4M16 3v4" stroke="#fdba74" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 15.5l1.8 1.8 3.2-3.6" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ClockGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#fdba74" strokeWidth="1.6" />
      <path d="M12 7.5V12l3.2 2" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HeartGlyph({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.5S3.5 15.4 3.5 9.6C3.5 6.9 5.6 5 8.1 5c1.7 0 3.1.9 3.9 2.2C12.8 5.9 14.2 5 15.9 5c2.5 0 4.6 1.9 4.6 4.6 0 5.8-8.5 10.9-8.5 10.9Z"
        fill="#fb7185"
        stroke="#f43f5e"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BagGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"
        stroke="#fb923c"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ChatGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.5a8.5 8.5 0 0 0-7.4 12.6L3.5 20.5l4.5-1.1A8.5 8.5 0 1 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8 11h8M8 14h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function WalletGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16.5 15h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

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

const CATEGORY_TILES: {
  href: string;
  label: string;
  glyph: "diamond" | "ticket" | "calendar" | "clock" | "heart";
}[] = [
  { href: "/#cat-diamond", label: "UID টপ আপ", glyph: "diamond" },
  { href: "/#cat-pass", label: "Level Up Pass", glyph: "ticket" },
  { href: "/#cat-weekly", label: "Weekly ও Monthly", glyph: "calendar" },
  { href: "/topup/weekly-lite", label: "Weekly Lite", glyph: "clock" },
  { href: "/#cat-like", label: "FF Like", glyph: "heart" },
];

function CategoryTileGlyph({ glyph }: { glyph: (typeof CATEGORY_TILES)[number]["glyph"] }) {
  switch (glyph) {
    case "diamond":
      return <DiamondGlyph />;
    case "ticket":
      return <TicketGlyph />;
    case "calendar":
      return <CalendarGlyph />;
    case "clock":
      return <ClockGlyph />;
    case "heart":
      return <HeartGlyph />;
  }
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
        take: 8,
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
  // Feeds the "Best Deals" card inside the OFFER section.
  const diamondPacks = packs.filter(
    (p) => p.category === "DIAMOND" && p.diamonds && p.diamonds > 0
  );
  const bestDeals = [...diamondPacks]
    .sort((a, b) => a.price / (a.diamonds ?? 1) - b.price / (b.diamonds ?? 1))
    .slice(0, 3);

  // OFFER cards: First-Time Offer + AI Premium Pack + best diamond deal.
  const offerPacks = [
    packs.find((p) => p.slug === "first-time-offer-3050-diamonds"),
    packs.find((p) => p.slug === "ai-premium-pack"),
    bestDeals[0],
  ].filter((p): p is Pack => Boolean(p));

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    label: CATEGORY_LABELS[cat],
    packs: packs.filter((p) => p.category === cat),
  })).filter((g) => g.packs.length > 0);

  const supportHref = settings.telegramUrl || "/page/contact-us";
  const supportExternal = Boolean(settings.telegramUrl);

  return (
    <div>
      {/* ---------- Hero banner (admin-changeable) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <div className="relative overflow-hidden rounded-3xl border border-orange-500/20 bg-stone-950">
          {settings.heroBannerImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.heroBannerImage}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25"
                aria-hidden="true"
              />
            </>
          ) : (
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(600px 300px at 20% 0%, rgba(249,115,22,0.25), transparent 60%), radial-gradient(500px 260px at 85% 10%, rgba(251,191,36,0.14), transparent 60%)",
              }}
            />
          )}
          <div className="animate-hero-copy relative px-6 py-10 md:px-10 md:py-14">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300">
                <FlameMark className="h-4 w-4" />
                Free Fire Diamond Top-Up · বাংলাদেশ
              </span>
              <h1 className="mt-4 text-4xl font-black leading-tight text-white md:text-5xl">
                <span className="block text-2xl font-black text-orange-400 md:text-3xl">
                  {settings.storeName}
                </span>
                <span className="mt-1 block bg-gradient-to-r from-amber-300 via-orange-400 to-orange-600 bg-clip-text text-transparent">
                  {settings.heroBannerTitle}
                </span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-stone-300 md:text-lg">
                {settings.heroBannerSubtitle}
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
        </div>
      </section>

      {/* ---------- Quick actions ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid grid-cols-3 gap-3">
          <a
            href={supportHref}
            {...(supportExternal
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
            className="flex flex-col items-center gap-1 rounded-2xl bg-sky-500 px-3 py-4 text-center text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-600"
          >
            <ChatGlyph className="h-6 w-6" />
            <span className="text-sm font-black">সাপোর্ট</span>
            <span className="text-[11px] text-sky-100">সাহায্য নিন</span>
          </a>
          <Link
            href="/add-funds"
            className="flex flex-col items-center gap-1 rounded-2xl bg-orange-500 px-3 py-4 text-center text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
          >
            <WalletGlyph className="h-6 w-6" />
            <span className="text-sm font-black">অ্যাড মানি</span>
            <span className="text-[11px] text-orange-100">ওয়ালেটে টাকা যোগ করুন</span>
          </Link>
          <Link
            href="/orders"
            className="flex flex-col items-center gap-1 rounded-2xl bg-emerald-500 px-3 py-4 text-center text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600"
          >
            <BagGlyph className="h-6 w-6" />
            <span className="text-sm font-black">মাই অর্ডার</span>
            <span className="text-[11px] text-emerald-100">অর্ডার দেখুন</span>
          </Link>
        </div>
      </section>

      {/* ---------- OFFER ---------- */}
      {offerPacks.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-10">
          <h2 className="text-center text-2xl font-black text-white">অফার</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {offerPacks.map((p: Pack) => (
              <PackCard key={p.slug} pack={p} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Free Fire category cards ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <h2 className="text-center text-2xl font-black text-white">Free Fire</h2>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.href + tile.label}
              href={tile.href}
              className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-gradient-to-b from-stone-900 to-stone-950 px-2 py-5 text-center shadow-lg transition hover:border-orange-500/50"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 ring-1 ring-orange-500/30">
                <CategoryTileGlyph glyph={tile.glyph} />
              </span>
              <span className="text-sm font-bold leading-tight text-white">
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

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

      {/* ---------- Latest Orders — Live (real completed orders only) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="rounded-2xl border border-white/10 bg-stone-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h2 className="flex items-center gap-2 text-lg font-black text-white">
              <BagGlyph />
              Latest Orders
            </h2>
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Live
            </span>
          </div>
          {recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-stone-400">
              এখনো কোনো সম্পন্ন অর্ডার নেই — প্রথম অর্ডারটি সম্পন্ন হলেই এখানে
              দেখা যাবে।
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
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
        </div>
      </section>

      {/* ---------- Contact & Support ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="text-2xl font-black text-white">যোগাযোগ ও সাপোর্ট</h2>
        <p className="mt-1 text-sm text-stone-400">
          সমস্যা হলে যেকোনো মাধ্যমে যোগাযোগ করুন — যত দ্রুত সম্ভব উত্তর দেওয়া
          হবে।
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {settings.telegramUrl && (
            <a
              href={settings.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-sky-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-600"
            >
              Telegram
            </a>
          )}
          {settings.contactEmail && (
            <a
              href={`mailto:${settings.contactEmail}`}
              className="rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Email
            </a>
          )}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <h3 className="font-bold text-white">যোগাযোগ রাখুন</h3>
            {settings.telegramUrl || settings.facebookUrl || settings.contactPhone ? (
              <ul className="mt-3 space-y-2 text-sm">
                {settings.telegramUrl && (
                  <li>
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sky-400 hover:underline"
                    >
                      Telegram →
                    </a>
                  </li>
                )}
                {settings.facebookUrl && (
                  <li>
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sky-400 hover:underline"
                    >
                      Facebook পেজ →
                    </a>
                  </li>
                )}
                {settings.contactPhone && (
                  <li className="text-stone-300">
                    ফোন:{" "}
                    <a
                      href={`tel:${settings.contactPhone}`}
                      className="font-semibold text-orange-400 hover:underline"
                    >
                      {settings.contactPhone}
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-stone-400">
                যোগাযোগের তথ্য এখনো যোগ করা হয়নি — শীঘ্রই যোগ করা হবে।
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <h3 className="font-bold text-white">আমাদের মোবাইল অ্যাপ</h3>
            <p className="mt-3 text-sm leading-relaxed text-stone-400">
              📱 মোবাইলে অ্যাপের মতো ব্যবহার করতে ব্রাউজারের মেনু (⋮) থেকে
              “Add to Home screen” চাপুন — হোম স্ক্রিনে On Fire আইকন যোগ হবে।
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <h3 className="font-bold text-white">সাপোর্ট সেন্টার</h3>
            {settings.telegramUrl || settings.contactEmail ? (
              <ul className="mt-3 space-y-2 text-sm">
                {settings.telegramUrl && (
                  <li className="flex items-center justify-between gap-2">
                    <span className="text-stone-400">Telegram Support</span>
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sky-400 hover:underline"
                    >
                      মেসেজ করুন →
                    </a>
                  </li>
                )}
                {settings.contactEmail && (
                  <li className="flex items-center justify-between gap-2">
                    <span className="text-stone-400">Email</span>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="font-semibold text-orange-400 hover:underline"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-stone-400">
                সাপোর্টের তথ্য এখনো যোগ করা হয়নি — শীঘ্রই যোগ করা হবে।
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
