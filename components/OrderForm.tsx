"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/Spinner";
import type { Pack } from "@/lib/packages";
import {
  PAYMENT_METHODS,
  paymentNumber,
  paymentActive,
  hasAnyPaymentNumber,
  type StoreSettings,
  type PaymentMethodKey,
} from "@/lib/settings";
import { formatTaka } from "@/lib/orders";

/** bKash/Nagad/Rocket transaction IDs are uppercase alphanumeric. */
export const TRX_ID_PATTERN = /^[A-Z0-9]{8,20}$/;

/** Simple email check for AI-pack delivery (access is emailed). */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Guest order numbers saved after a successful order, so the
 *  /track page can offer them back as quick links. Last ~5,
 *  newest first. Read by TrackForm — kept here (not lib/) because
 *  the backend squad owns lib/ in this round. */
export const RECENT_ORDERS_KEY = "onfire_recent_orders";

/** Copy feedback that resets itself after ~2s ("✓ কপি হয়েছে"
 *  must not stick forever). Returns [flag, trigger]. */
function useCopyFeedback(): [boolean, () => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), 2000);
    return () => clearTimeout(t);
  }, [on]);
  return [on, () => setOn(true)];
}

function defaultMethod(settings: StoreSettings): PaymentMethodKey {
  // Prefer an active method that already has a number configured,
  // otherwise the first active method.
  const withNumber = PAYMENT_METHODS.find(
    (m) => paymentActive(settings, m.key) && paymentNumber(settings, m.key)
  );
  if (withNumber) return withNumber.key;
  const active = PAYMENT_METHODS.find((m) => paymentActive(settings, m.key));
  return active ? active.key : "bkash";
}

interface Props {
  pack: Pack;
  settings: StoreSettings;
  customerPhone: string | null;
  /** Wallet checkout is only offered to logged-in customers. */
  isLoggedIn: boolean;
  /** Current wallet balance in whole taka (0 for guests). */
  walletBalance: number;
  /** Yellow warning shown above the UID field (First-Time Offer:
   *  one UID = one use). */
  uidWarning?: string;
  /** Called when the buyer explicitly picks a payment choice
   *  (wallet/instant or a bKash/Nagad/Rocket method) — lets the
   *  category page advance its step indicator to Step 3. */
  onPaymentChosen?: () => void;
}

export default function OrderForm({
  pack,
  settings,
  customerPhone,
  isLoggedIn,
  walletBalance,
  uidWarning,
  onPaymentChosen,
}: Props) {
  // AI packs are delivered by email, not by Free Fire UID — the form
  // asks for an email address instead of a UID (and no nickname).
  const isAi = pack.category === "AI";
  const isLike = pack.category === "LIKE";
  const [uid, setUid] = useState("");
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [phone, setPhone] = useState(customerPhone ?? "");
  const [method, setMethod] = useState<PaymentMethodKey>(() => defaultMethod(settings));
  const [trxId, setTrxId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{
    orderNumber: string;
    paidByWallet?: boolean;
  } | null>(null);
  const [copied, showCopied] = useCopyFeedback();
  const [copiedNumber, showCopiedNumber] = useCopyFeedback();
  // Sticky total bar (H1): hidden while the in-form total bar is
  // in view, so the two never stack.
  const totalBarRef = useRef<HTMLDivElement>(null);
  const [totalInView, setTotalInView] = useState(false);
  // Coupon code — validated server-side; the discount is a percent of
  // the subtotal and is re-checked at order time. Empty until the
  // owner creates codes from /admin/promos.
  const [couponCode, setCouponCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const paymentsReady = hasAnyPaymentNumber(settings);
  // Defence-in-depth: a stock-0 pack must never reach the submit
  // path. The per-pack page and CategoryTopupForm already hide the
  // form for stock-0 packs; this guard covers any other route in.
  const outOfStock = pack.stock <= 0;
  const selectedNumber = paymentNumber(settings, method);
  const anyMethodActive = PAYMENT_METHODS.some((m) =>
    paymentActive(settings, m.key)
  );
  const subtotal = pack.price * quantity;
  const discount = appliedPromo
    ? Math.floor((subtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const total = subtotal - discount;

  // Hide the sticky total bar once the in-form total bar scrolls
  // into view (at least half visible).
  useEffect(() => {
    const el = totalBarRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setTotalInView(entry.isIntersecting),
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // While a checkout form is on screen, its sticky total bar owns
  // the bottom-right corner — hide the floating support button so
  // it can never cover the order button (globals.css hides
  // .support-fab under this attribute).
  useEffect(() => {
    document.body.dataset.checkout = "true";
    return () => {
      delete document.body.dataset.checkout;
    };
  }, []);

  // Guest order-number persistence: after a successful order, keep
  // the number on this device so /track can offer it back as a
  // quick link. Local only — never sent anywhere.
  useEffect(() => {
    if (!done) return;
    try {
      const raw = localStorage.getItem(RECENT_ORDERS_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      const next = [
        done.orderNumber,
        ...list.filter((n) => n !== done.orderNumber),
      ].slice(0, 5);
      localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
    } catch {
      // Private mode / storage blocked — the number is still shown
      // on screen, so nothing is lost.
    }
  }, [done]);

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setCouponError("কুপন কোড দিন।");
      return;
    }
    setCouponError("");
    setApplyingCoupon(true);
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, total: subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        const serverError: string =
          data.error ?? "কুপন কোডটি সঠিক নয়।";
        // "সঠিক নয়" means the code itself didn't match — nudge the
        // buyer to check spelling/case before giving up. Other
        // errors (expired / disabled / limit reached) explain
        // themselves and get no hint.
        setCouponError(
          serverError.includes("সঠিক নয়")
            ? `${serverError} বানান ও বড়-ছোট হাতের অক্ষর মিলিয়ে দেখুন।`
            : serverError
        );
        setAppliedPromo(null);
        return;
      }
      setAppliedPromo({
        code: data.code,
        discountPercent: data.discountPercent,
      });
    } catch {
      setCouponError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setApplyingCoupon(false);
    }
  }

  /** Two ways to pay: from the wallet balance, or instantly via
   *  bKash/Nagad/Rocket Send Money. The wallet option is only
   *  usable when logged in with enough balance — the server
   *  re-checks both before deducting. */
  const [payChoice, setPayChoice] = useState<"wallet" | "instant">("instant");
  const walletEnough = isLoggedIn && walletBalance >= total;

  async function copyOrderNumber() {
    if (!done) return;
    try {
      await navigator.clipboard.writeText(done.orderNumber);
      showCopied();
    } catch {
      // Clipboard unavailable — the number stays visible on screen.
    }
  }

  /** Copy the selected payment number (only rendered when a real
   *  number is configured — never for the "শীঘ্রই আসছে"
   *  placeholder). */
  async function copyPaymentNumber() {
    if (!selectedNumber) return;
    try {
      await navigator.clipboard.writeText(selectedNumber);
      showCopiedNumber();
    } catch {
      // Clipboard unavailable — the number stays visible on screen.
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (outOfStock) {
      setError("এই প্যাকটি এখন স্টক নেই — পরে আবার দেখুন।");
      return;
    }
    if (isAi) {
      if (!EMAIL_PATTERN.test(email.trim())) {
        setError("সঠিক ইমেইল ঠিকানা দিন — অ্যাকসেস এই ইমেইলে পাঠানো হবে।");
        return;
      }
    } else if (!/^\d{5,12}$/.test(uid.trim())) {
      setError("সঠিক Free Fire UID দিন (শুধু সংখ্যা, ৫–১২ ডিজিট)।");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }
    // Wallet payment needs no payment number and no TrxID — the
    // server re-checks the balance and deducts atomically.
    let trx = "";
    if (payChoice === "wallet") {
      if (!isLoggedIn) {
        setError("ওয়ালেট থেকে পেমেন্ট করতে লগইন করুন।");
        return;
      }
      if (walletBalance < total) {
        setError("ওয়ালেটে যথেষ্ট ব্যালেন্স নেই — অ্যাড মানি করে নিন।");
        return;
      }
    } else {
      if (!anyMethodActive) {
        setError("এই মুহূর্তে কোনো পেমেন্ট মাধ্যম চালু নেই — সাপোর্টে যোগাযোগ করুন।");
        return;
      }
      trx = trxId.trim().toUpperCase();
      if (paymentsReady && !trx) {
        setError("পেমেন্টের ট্রানজাকশন আইডি দিন।");
        return;
      }
      if (trx && !TRX_ID_PATTERN.test(trx)) {
        setError("সঠিক ট্রানজাকশন আইডি দিন (ইংরেজি অক্ষর ও সংখ্যা, ৮–২০ অক্ষর)।");
        return;
      }
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug: pack.slug,
          quantity,
          ...(isAi
            ? { deliveryEmail: email.trim() }
            : {
                playerUid: uid.trim(),
                playerNickname: nickname.trim() || undefined,
              }),
          phone: phone.trim(),
          paymentMethod: payChoice === "wallet" ? "wallet" : method,
          transactionId: trx || undefined,
          promoCode: appliedPromo?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "অর্ডার করা যায়নি — আবার চেষ্টা করুন।");
        return;
      }
      setDone({
        orderNumber: data.orderNumber,
        paidByWallet: payChoice === "wallet",
      });
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-3xl">🎉</p>
        <h2 className="mt-2 text-xl font-black text-slate-900">অর্ডার সফল হয়েছে!</h2>
        <p className="mt-2 text-sm text-slate-600">
          আপনার অর্ডার নম্বর:
        </p>
        <p className="mt-1 font-mono text-2xl font-black tracking-wider text-brand-500">
          {done.orderNumber}
        </p>
        <button
          type="button"
          onClick={copyOrderNumber}
          className="mt-2 rounded-full border border-slate-300 bg-slate-50 px-4 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-100"
        >
          {copied ? "✓ কপি হয়েছে" : "অর্ডার নম্বর কপি করুন"}
        </button>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          {done.paidByWallet
            ? "ওয়ালেট থেকে পেমেন্ট সম্পন্ন হয়েছে — ডেলিভারি অপেক্ষমাণ। অর্ডার নম্বরটি সংরক্ষণ করে রাখুন।"
            : isAi
              ? "পেমেন্ট যাচাই শেষে AI টুলের অ্যাকসেস আপনার ইমেইলে পাঠানো হবে। অর্ডার নম্বরটি সংরক্ষণ করে রাখুন।"
              : isLike
                ? "পেমেন্ট যাচাই শেষে লাইক আপনার প্রোফাইলে যাবে। অর্ডার নম্বরটি সংরক্ষণ করে রাখুন।"
                : "পেমেন্ট যাচাই শেষে ডায়মন্ড পাঠানো হবে। অর্ডার নম্বরটি সংরক্ষণ করে রাখুন।"}
        </p>
        <p className="mt-2 text-sm font-bold text-slate-700">
          {pack.category === "OFFER"
            ? "ডেলিভারি সাধারণত ৫–৩০ মিনিটে হয় (সর্বোচ্চ ২৪ ঘণ্টা)।"
            : "ডেলিভারি সাধারণত ১–১০ মিনিটে হয় (সর্বোচ্চ ২৪ ঘণ্টা)।"}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          অর্ডার নম্বরটির স্ক্রিনশট নিয়ে রাখুন — পরে ট্র্যাক করতে লাগবে।
        </p>
        <Link
          href={`/track?order=${encodeURIComponent(done.orderNumber)}`}
          className="mt-5 inline-block rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
        >
          অর্ডার ট্র্যাক করুন
        </Link>
      </div>
    );
  }

  if (outOfStock) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
        <p className="text-lg font-black text-slate-900">স্টক নেই</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          {pack.name} এখন স্টক শেষ — নতুন স্টক এলে আবার অর্ডার করা যাবে।
        </p>
      </div>
    );
  }

  return (
    <>
    <form id="order-form" onSubmit={submit} className="space-y-5">
      {!paymentsReady && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-700">
          পেমেন্ট নম্বর এখনো যোগ করা হয়নি — অর্ডারটি অপেক্ষমাণ থাকবে।
          পেমেন্টের জন্য{" "}
          <Link href="/page/contact-us" className="font-bold underline">
            সাপোর্টে যোগাযোগ করুন
          </Link>
          ।
        </div>
      )}

      {isAi ? (
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-bold text-slate-800">
            ইমেইল ঠিকানা <span className="text-brand-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value.trimStart())}
            placeholder="যেমন: you@example.com"
            className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-400">
            AI টুলের অ্যাকসেস এই ইমেইলেই পাঠানো হবে — ঠিকানাটা ভালো করে
            মিলিয়ে নিন।
          </p>
        </div>
      ) : (
        <div>
          {uidWarning && (
            <p className="mb-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700">
              ⚠ {uidWarning}
            </p>
          )}
          <label htmlFor="uid" className="mb-1 block text-sm font-bold text-slate-800">
            Free Fire UID <span className="text-brand-500">*</span>
          </label>
          <input
            id="uid"
            inputMode="numeric"
            maxLength={12}
            value={uid}
            onChange={(e) => setUid(e.target.value.replace(/\D/g, ""))}
            placeholder="যেমন: 1234567890"
            className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-400">
            গেমের প্রোফাইলে আপনার নামের নিচে যে আইডি নম্বর থাকে, সেটাই UID।
            পাসওয়ার্ড কখনো দেবেন না।
          </p>
        </div>
      )}

      {!isAi && (
        <div>
          <label htmlFor="nickname" className="mb-1 block text-sm font-bold text-slate-800">
            গেমের নাম (Nickname)
          </label>
          <input
            id="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="যেমন: OnFire_Gamer"
            className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
        </div>
      )}

      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-bold text-slate-800">
          মোবাইল নম্বর <span className="text-brand-500">*</span>
        </label>
        <input
          id="phone"
          inputMode="tel"
          autoComplete="tel"
          maxLength={11}
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="01XXXXXXXXX"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-400">
          অর্ডার সংক্রান্ত আপডেট এই নম্বরে জানানো হবে।
        </p>
      </div>

      <div>
        <label
          htmlFor="quantity"
          className="mb-1 block text-sm font-bold text-slate-800"
        >
          পরিমাণ
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="পরিমাণ কমান"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-xl font-black text-slate-900 transition hover:border-brand-500 disabled:opacity-40"
          >
            −
          </button>
          <input
            id="quantity"
            inputMode="numeric"
            aria-label="পরিমাণ"
            value={quantity}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\D/g, ""));
              setQuantity(n >= 1 && n <= 10 ? n : quantity);
            }}
            onBlur={(e) => {
              const n = Number(e.target.value.replace(/\D/g, ""));
              if (n >= 1 && n <= 10) setQuantity(n);
            }}
            className="h-11 w-16 rounded-xl border border-slate-300 bg-slate-100 text-center text-lg font-black text-slate-900 focus:border-brand-500 focus:outline-none"
          />
          <button
            type="button"
            aria-label="পরিমাণ বাড়ান"
            disabled={quantity >= 10}
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-xl font-black text-slate-900 transition hover:border-brand-500 disabled:opacity-40"
          >
            +
          </button>
          <span className="text-sm text-slate-500">
            মোট: <span className="font-bold text-brand-500">{formatTaka(total)}</span>
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          এক অর্ডারে সর্বোচ্চ ১০টি পর্যন্ত নেওয়া যায়।
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-bold text-slate-800">
          পেমেন্ট করবেন যেভাবে <span className="text-brand-500">*</span>
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {/* Wallet payment — logged-in customers only, needs enough balance. */}
          <button
            type="button"
            disabled={!walletEnough}
            onClick={() => {
              setPayChoice("wallet");
              onPaymentChosen?.();
            }}
            className={`rounded-xl border p-3 text-left transition ${
              payChoice === "wallet"
                ? "border-brand-500 bg-brand-500/10"
                : "border-slate-300 bg-slate-100 hover:border-slate-300"
            } ${!walletEnough ? "cursor-not-allowed opacity-60" : ""}`}
          >
            <span className="text-sm font-black text-slate-900">
              👛 ওয়ালেট থেকে পেমেন্ট
            </span>
            {isLoggedIn ? (
              <>
                <span className="mt-1 block text-sm font-bold text-brand-500">
                  ব্যালেন্স: {formatTaka(walletBalance)}
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  {walletBalance >= total
                    ? `পেমেন্টের পর বাকি থাকবে ${formatTaka(walletBalance - total)}`
                    : `ব্যালেন্স কম — ${formatTaka(total)} লাগবে`}
                </span>
              </>
            ) : (
              <span className="mt-1 block text-xs text-slate-500">
                ব্যবহার করতে লগইন করুন
              </span>
            )}
          </button>
          {/* Instant payment — Send Money + TrxID, as before. */}
          <button
            type="button"
            onClick={() => {
              setPayChoice("instant");
              onPaymentChosen?.();
            }}
            className={`rounded-xl border p-3 text-left transition ${
              payChoice === "instant"
                ? "border-brand-500 bg-brand-500/10"
                : "border-slate-300 bg-slate-100 hover:border-slate-300"
            }`}
          >
            <span className="text-sm font-black text-slate-900">
              ⚡ ইনস্ট্যান্ট পেমেন্ট
            </span>
            <span className="mt-1 block text-sm font-bold text-brand-500">
              {formatTaka(total)} সরাসরি পাঠান
            </span>
            <span className="mt-0.5 block text-xs text-slate-400">
              bKash / Nagad / Rocket — Send Money করে TrxID দিন
            </span>
          </button>
        </div>
        {payChoice === "wallet" &&
          (walletEnough ? (
            <p className="mt-2 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
              ওয়ালেট থেকে{" "}
              <span className="font-bold text-brand-500">{formatTaka(total)}</span>{" "}
              কাটা হবে — পেমেন্টের পর ব্যালেন্স থাকবে{" "}
              <span className="font-bold text-slate-900">
                {formatTaka(walletBalance - total)}
              </span>
              ।
            </p>
          ) : (
            <p className="mt-2 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
              ওয়ালেটে যথেষ্ট টাকা নেই —{" "}
              <Link
                href="/add-funds"
                className="font-bold text-brand-500 hover:underline"
              >
                অ্যাড মানি করুন
              </Link>{" "}
              অথবা ইনস্ট্যান্ট পেমেন্ট বেছে নিন।
            </p>
          ))}
        {!isLoggedIn && (
          <p className="mt-2 text-xs text-slate-400">
            ওয়ালেট থেকে পেমেন্ট করতে{" "}
            <Link href="/login" className="font-bold text-brand-500 underline">
              লগইন করুন
            </Link>{" "}
            — লগইন ছাড়া ইনস্ট্যান্ট পেমেন্টে নিতে পারবেন।
          </p>
        )}
        {payChoice === "instant" && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-bold text-slate-800">
              পেমেন্ট মাধ্যম <span className="text-brand-500">*</span>
            </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {PAYMENT_METHODS.map((m) => {
            const num = paymentNumber(settings, m.key);
            const active = paymentActive(settings, m.key);
            const disabled = !active;
            const selected = method === m.key;
            return (
              <button
                key={m.key}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setMethod(m.key);
                  onPaymentChosen?.();
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  selected
                    ? "border-brand-500 bg-brand-500/10"
                    : "border-slate-300 bg-slate-100 hover:border-slate-300"
                } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
              >
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-xs font-black text-white"
                  style={{ backgroundColor: m.color }}
                >
                  {m.label}
                </span>
                <span className="mt-2 block font-mono text-sm font-bold text-slate-900">
                  {num ? num : "নম্বর শীঘ্রই আসছে"}
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  {num ? "এই নম্বরে Send Money করুন" : "এখনো যোগ করা হয়নি"}
                </span>
              </button>
            );
          })}
        </div>
        {selectedNumber && (
          <div className="mt-2 rounded-lg bg-slate-100 p-3">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              <span>
                <span className="font-bold text-brand-500">
                  {formatTaka(total)}
                </span>{" "}
                পাঠান{" "}
                <span className="font-bold text-slate-900">
                  {PAYMENT_METHODS.find((m) => m.key === method)?.label}
                </span>{" "}
                নম্বরে:{" "}
                <span className="font-mono font-bold text-slate-900">
                  {selectedNumber}
                </span>
                {quantity > 1 && (
                  <span className="text-slate-500">
                    {" "}
                    ({formatTaka(pack.price)} × {quantity})
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={copyPaymentNumber}
                className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-50"
              >
                {copiedNumber ? "✓ কপি হয়েছে" : "নম্বর কপি করুন"}
              </button>
            </p>
            {/* Send Money 3-step mini-guide — typing an 11-digit
                number from memory is the most error-prone moment,
                so spell out the flow with a realistic TrxID shape. */}
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
              <li>
                উপরের নম্বরে {formatTaka(total)} Send Money করুন (রিচার্জ
                নয়)।
              </li>
              <li>SMS বা অ্যাপ থেকে TrxID কপি করুন।</li>
              <li>নিচের ঘরে TrxID বসিয়ে অর্ডার করুন।</li>
            </ol>
            <p className="mt-2 text-xs text-slate-400">
              TrxID দেখতে যেমন: 9HX7K2M4Q1 (১০ অক্ষর)।
            </p>
          </div>
        )}
          </div>
        )}
      </div>

      {payChoice === "instant" && (
      <div>
        <label htmlFor="trxid" className="mb-1 block text-sm font-bold text-slate-800">
          ট্রানজাকশন আইডি {paymentsReady && <span className="text-brand-500">*</span>}
        </label>
        <input
          id="trxid"
          value={trxId}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={20}
          onChange={(e) =>
            setTrxId(e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase())
          }
          placeholder="পেমেন্টের পর পাওয়া TrxID লিখুন"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 font-mono uppercase text-slate-900 placeholder:text-slate-400 placeholder:normal-case focus:border-brand-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-400">
          TrxID ইংরেজি অক্ষর ও সংখ্যায় হয় (৮–২০ অক্ষর) — যেমন bKash-এর
          ১০ অক্ষরের আইডি।
        </p>
      </div>
      )}

      {/* ---------- Coupon code — validated server-side; the discount
          is a percent of the subtotal. No codes are built in — the
          owner creates them from /admin/promos. ---------- */}
      <div>
        <label htmlFor="coupon" className="sr-only">
          কুপন কোড
        </label>
        <div className="flex gap-2">
          <input
            id="coupon"
            value={couponCode}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            disabled={!!appliedPromo}
            onChange={(e) =>
              setCouponCode(e.target.value.replace(/[^A-Za-z0-9-]/g, "").toUpperCase())
            }
            placeholder="কুপন কোড থাকলে লিখুন"
            className="min-w-0 flex-1 rounded-xl border border-dashed border-slate-300 bg-slate-100 px-4 py-3 font-mono uppercase text-slate-900 placeholder:text-slate-400 placeholder:normal-case focus:border-brand-500 focus:outline-none disabled:opacity-60"
          />
          {appliedPromo ? (
            <button
              type="button"
              onClick={() => {
                setAppliedPromo(null);
                setCouponCode("");
                setCouponError("");
              }}
              className="shrink-0 rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
            >
              ✕ বাতিল
            </button>
          ) : (
            <button
              type="button"
              onClick={applyCoupon}
              disabled={applyingCoupon}
              className="flex shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
            >
              {applyingCoupon ? (
                <>
                  <Spinner /> যাচাই হচ্ছে…
                </>
              ) : (
                "🎟 Apply"
              )}
            </button>
          )}
        </div>
        {appliedPromo && (
          <p className="mt-2 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700">
            ✓ কুপন প্রয়োগ হয়েছে — {appliedPromo.discountPercent}% ছাড়
            ({formatTaka(discount)})।
          </p>
        )}
        {couponError && (
          <p className="mt-2 text-sm text-red-600">{couponError}</p>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Instant path unavailable (no bKash/Nagad/Rocket active) —
          wallet checkout still works; say so instead of a dead button. */}
      {payChoice === "instant" && !anyMethodActive && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700">
          এই মুহূর্তে ইনস্ট্যান্ট পেমেন্ট চালু নেই — ওয়ালেট থেকে পেমেন্ট
          করুন অথবা সাপোর্টে যোগাযোগ করুন।
        </p>
      )}

      {/* In-form total + order button. The 3-line breakdown always
          renders (pack price × qty = subtotal / coupon / total) and
          reuses the same subtotal/discount/total as the sticky bar
          below — one source of truth, no duplicated math. */}
      <div
        ref={totalBarRef}
        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-slate-900">
            {pack.name}
            {quantity > 1 && <span> × {quantity}</span>}
          </p>
          <dl className="mt-1 space-y-0.5 text-sm text-slate-500">
            <div className="flex justify-between gap-4">
              <dt>
                {formatTaka(pack.price)} × {quantity}
              </dt>
              <dd className="font-bold text-slate-700">
                {formatTaka(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>কুপন ছাড়</dt>
              <dd
                className={
                  appliedPromo ? "font-bold text-emerald-600" : "text-slate-500"
                }
              >
                −{formatTaka(discount)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-200 pt-1">
              <dt className="font-bold text-slate-900">মোট</dt>
              <dd className="text-xl font-black text-brand-500">
                {formatTaka(total)}
              </dd>
            </div>
          </dl>
        </div>
        <button
          type="submit"
          disabled={submitting || (payChoice === "instant" && !anyMethodActive)}
          className="flex shrink-0 items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
        >
          {submitting && <Spinner />}
          {submitting ? "অর্ডার হচ্ছে…" : "অর্ডার করুন"}
        </button>
      </div>
    </form>

    {/* Sticky checkout bar (H1): fixed above the bottom nav while
        the in-form total is off-screen, so the buyer always sees
        the running total and the order button. Shares the same
        subtotal/discount/total above. Hidden (unmounted) once the
        in-form bar scrolls into view. */}
    {!totalInView && (
      <div
        className="fixed inset-x-0 z-40"
        style={{ bottom: "calc(82px + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-3xl px-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-900">
                {pack.name}
                {quantity > 1 && <span> × {quantity}</span>}
              </p>
              <p className="text-base font-black leading-tight text-brand-500">
                {formatTaka(total)}{" "}
                {appliedPromo && (
                  <del className="text-xs font-normal text-slate-400">
                    {formatTaka(subtotal)}
                  </del>
                )}
              </p>
            </div>
            <button
              type="submit"
              form="order-form"
              disabled={
                submitting || (payChoice === "instant" && !anyMethodActive)
              }
              className="flex shrink-0 items-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
            >
              {submitting && <Spinner />}
              {submitting ? "অর্ডার হচ্ছে…" : "অর্ডার করুন"}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
