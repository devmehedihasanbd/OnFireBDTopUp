"use client";

import { useEffect, useState } from "react";
import OrderForm from "@/components/OrderForm";
import TrustStrip from "@/components/TrustStrip";
import type { Pack } from "@/lib/packages";
import type { StoreSettings } from "@/lib/settings";
import { formatTaka, formatStock } from "@/lib/orders";

/**
 * Category top-up page form — the reference's 3-step flow:
 *   1. Select Package — grid of the category's packs
 *   2. Account Info — UID / email + phone (inside OrderForm)
 *   3. Payment Method — wallet or instant bKash/Nagad/Rocket (inside OrderForm)
 *
 * The OrderForm is reused unchanged (keyed by the selected pack slug),
 * so all validation and payment logic stays identical to the
 * per-pack pages. Guest instant purchase stays available; wallet
 * stays login-only, exactly as before.
 */
export default function CategoryTopupForm({
  packs,
  initialSlug,
  settings,
  customerPhone,
  isLoggedIn,
  walletBalance,
  uidWarning,
}: {
  packs: Pack[];
  initialSlug?: string;
  settings: StoreSettings;
  customerPhone: string | null;
  isLoggedIn: boolean;
  walletBalance: number;
  /** Yellow warning above the UID field (First-Time Offer: one UID = one use). */
  uidWarning?: string;
}) {
  // No pack is pre-selected: the buyer must pick one first
  // (Total ৳0 until then). ?package=<slug> still pre-selects —
  // but only when that pack is actually in stock.
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    if (initialSlug) {
      const match = packs.find((p) => p.slug === initialSlug);
      if (match && match.stock > 0) return initialSlug;
    }
    return "";
  });
  const selected = packs.find((p) => p.slug === selectedSlug) ?? null;
  // Step indicator state, derived from the buyer's progress —
  // Step 1 is done once a pack is picked, Step 2 is active while
  // the account form shows, Step 3 turns active once the buyer
  // explicitly picks a payment choice (reported up from OrderForm).
  const [paymentChosen, setPaymentChosen] = useState(false);
  useEffect(() => {
    setPaymentChosen(false);
  }, [selectedSlug]);
  const steps = [
    { label: "প্যাকেজ বেছে নিন", done: !!selected, active: !selected },
    {
      label: "অ্যাকাউন্টের তথ্য",
      done: paymentChosen,
      active: !!selected && !paymentChosen,
    },
    { label: "পেমেন্ট মাধ্যম", done: false, active: paymentChosen },
  ];

  if (packs.length === 0) return null;

  return (
    <div>
      <TrustStrip />

      {/* ---------- Step indicator ---------- */}
      <ol className="mt-4 flex items-center gap-1 text-center text-[11px] font-bold sm:gap-2 sm:text-xs">
        {steps.map((step, i) => (
          <li
            key={step.label}
            aria-current={step.active ? "step" : undefined}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 ${
              step.active
                ? "bg-brand-500 text-white"
                : step.done
                  ? "bg-brand-500/10 text-brand-700"
                  : "bg-slate-100 text-slate-600"
            }`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                step.active
                  ? "bg-white/25 text-white"
                  : step.done
                    ? "bg-brand-500 text-white"
                    : "bg-slate-200 text-slate-600"
              }`}
            >
              {step.done ? "✓" : i + 1}
            </span>
            {step.label}
          </li>
        ))}
      </ol>

      {/* ---------- Step 1: package selector ---------- */}
      <div className="mt-4">
        <h2 className="text-sm font-black text-slate-900">
          ১. প্যাকেজ বেছে নিন
        </h2>
        <div
          className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
          role="radiogroup"
          aria-label="Package"
        >
          {packs.map((pack) => {
            const active = pack.slug === selected?.slug;
            const outOfStock = pack.stock <= 0;
            const stockLine = formatStock(pack.stock);
            return (
              <button
                key={pack.slug}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={outOfStock}
                onClick={() => setSelectedSlug(pack.slug)}
                className={`rounded-xl border p-3 text-left transition ${
                  outOfStock
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                    : active
                      ? "border-brand-500 bg-brand-500/10 ring-1 ring-brand-500"
                      : "border-slate-200 bg-white hover:border-brand-300"
                }`}
              >
                <span className="block text-sm font-bold leading-tight text-slate-900">
                  {pack.name}
                </span>
                {pack.diamonds ? (
                  <span className="mt-0.5 block text-xs text-slate-500">
                    💎 {pack.diamonds.toLocaleString("en-IN")} Diamonds
                  </span>
                ) : pack.category === "LIKE" ? (
                  <span className="mt-0.5 block text-xs text-slate-500">
                    ❤️ প্রোফাইল লাইক
                  </span>
                ) : pack.category === "AI" ? (
                  <span className="mt-0.5 block text-xs text-slate-500">
                    🤖 ২০টি AI টুল · ৩০ দিন
                  </span>
                ) : (
                  <span className="mt-0.5 block text-xs text-slate-500">
                    মেম্বারশিপ
                  </span>
                )}
                <span className="mt-1.5 block">
                  {pack.oldPrice && (
                    <del className="mr-1.5 text-xs text-slate-400">
                      {formatTaka(pack.oldPrice)}
                    </del>
                  )}
                  <span className="text-base font-black text-brand-600">
                    {formatTaka(pack.price)}
                  </span>
                </span>
                {outOfStock ? (
                  <span className="mt-1 block text-xs font-bold text-red-500">
                    Out of Stock
                  </span>
                ) : (
                  stockLine && (
                    <span className="mt-1 block text-xs font-bold text-emerald-600">
                      {stockLine}
                    </span>
                  )
                )}
                {pack.badge && (
                  <span className="mt-1 inline-block rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-black text-brand-600">
                    {pack.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------- Steps 2 + 3: the existing order form ---------- */}
      {selected ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-900">
            ২. অ্যাকাউন্টের তথ্য ও ৩. পেমেন্ট
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {selected.name} —{" "}
            <span className="font-bold text-brand-600">
              {formatTaka(selected.price)}
            </span>
          </p>
          <div className="mt-4">
            <OrderForm
              key={selected.slug}
              pack={selected}
              settings={settings}
              customerPhone={customerPhone}
              isLoggedIn={isLoggedIn}
              walletBalance={walletBalance}
              uidWarning={uidWarning}
              onPaymentChosen={() => setPaymentChosen(true)}
            />
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-900">
            ২. অ্যাকাউন্টের তথ্য ও ৩. পেমেন্ট
          </h2>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
            <p className="text-xl font-black text-brand-500">{formatTaka(0)}</p>
            <button
              type="button"
              disabled
              className="shrink-0 cursor-not-allowed rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white opacity-50"
            >
              ⚡ প্যাকেজ বেছে নিন
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            উপরে একটি প্যাকেজ বেছে নিন — তারপর UID ও পেমেন্টের তথ্য আসবে।
          </p>
        </div>
      )}
    </div>
  );
}
