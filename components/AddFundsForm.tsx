"use client";

import { useEffect, useState } from "react";
import { PAYMENT_METHODS, paymentNumber, paymentActive, type StoreSettings, type PaymentMethodKey } from "@/lib/settings";
import { TRX_ID_PATTERN } from "./OrderForm";
import { formatTaka } from "@/lib/orders";

/** Server-side cap in app/api/add-funds/route.ts (MAX_ADD_FUNDS). */
const MAX_ADD_FUNDS = 100000;

/** Quick amounts offered as chips below the amount field. */
const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000];

/** Copy feedback that resets itself after ~2s — same pattern as
 *  OrderForm's useCopyFeedback. */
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
  const withNumber = PAYMENT_METHODS.find(
    (m) => paymentActive(settings, m.key) && paymentNumber(settings, m.key)
  );
  if (withNumber) return withNumber.key;
  const active = PAYMENT_METHODS.find((m) => paymentActive(settings, m.key));
  return active ? active.key : "bkash";
}

export default function AddFundsForm({ settings }: { settings: StoreSettings }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethodKey>(() => defaultMethod(settings));
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [copiedNumber, showCopiedNumber] = useCopyFeedback();

  const selectedNumber = paymentNumber(settings, method);
  const anyMethodActive = PAYMENT_METHODS.some((m) =>
    paymentActive(settings, m.key)
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amt = Number(amount);
    if (!Number.isInteger(amt) || amt < 10) {
      setError("কমপক্ষে ৳১০ অ্যাড করতে হবে।");
      return;
    }
    if (amt > MAX_ADD_FUNDS) {
      setError("একবারে সর্বোচ্চ ৳১,০০,০০০ অ্যাড করা যাবে।");
      return;
    }
    if (!trxId.trim()) {
      setError("পেমেন্টের ট্রানজাকশন আইডি দিন।");
      return;
    }
    if (!TRX_ID_PATTERN.test(trxId.trim().toUpperCase())) {
      setError("সঠিক ট্রানজাকশন আইডি দিন (ইংরেজি অক্ষর ও সংখ্যা, ৮–২০ অক্ষর)।");
      return;
    }
    if (!anyMethodActive) {
      setError("এই মুহূর্তে কোনো পেমেন্ট মাধ্যম চালু নেই — সাপোর্টে যোগাযোগ করুন।");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/add-funds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt, paymentMethod: method, transactionId: trxId.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "অনুরোধ পাঠানো যায়নি — আবার চেষ্টা করুন।");
        return;
      }
      setDone(true);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  /** Copy the selected payment number (only rendered when a real
   *  number is configured — never for the "শীঘ্রই আসছে"
   *  placeholder). Same pattern as OrderForm. */
  async function copyPaymentNumber() {
    if (!selectedNumber) return;
    try {
      await navigator.clipboard.writeText(selectedNumber);
      showCopiedNumber();
    } catch {
      // Clipboard unavailable — the number stays visible on screen.
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-3xl">✅</p>
        <h2 className="mt-2 text-lg font-black text-slate-900">অনুরোধ পাঠানো হয়েছে!</h2>
        <p className="mt-2 text-sm text-slate-600">
          যাচাই শেষে আপনার অ্যাকাউন্টে ফান্ড যোগ করা হবে। স্ট্যাটাস{" "}
          <a href="/transactions" className="font-bold text-brand-500 hover:underline">
            ট্রানজাকশন পাতায়
          </a>{" "}
          দেখতে পারবেন।
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="amount" className="mb-1 block text-sm font-bold text-slate-800">
          পরিমাণ (টাকা) <span className="text-brand-500">*</span>
        </label>
        <input
          id="amount"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          placeholder="যেমন: 500"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAmount(String(v))}
              aria-pressed={amount === String(v)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-bold transition ${
                amount === String(v)
                  ? "border-brand-500 bg-brand-500/10 text-brand-500"
                  : "border-slate-300 bg-slate-100 text-slate-700 hover:border-brand-500/50"
              }`}
            >
              {formatTaka(v)}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-400">
          সর্বনিম্ন ৳১০, সর্বোচ্চ ৳১,০০,০০০ একবারে।
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-bold text-slate-800">
          পেমেন্ট মাধ্যম <span className="text-brand-500">*</span>
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {PAYMENT_METHODS.map((m) => {
            const num = paymentNumber(settings, m.key);
            const disabled = !paymentActive(settings, m.key);
            const selected = method === m.key;
            return (
              <button
                key={m.key}
                type="button"
                disabled={disabled}
                onClick={() => setMethod(m.key)}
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
              </button>
            );
          })}
        </div>
        {selectedNumber && (
          <div className="mt-2 rounded-lg bg-slate-100 p-3">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              <span>
                <span className="font-bold text-brand-500">
                  {amount ? formatTaka(Number(amount)) : "৳___"}
                </span>{" "}
                পাঠান{" "}
                <span className="font-bold text-slate-900">
                  {PAYMENT_METHODS.find((m) => m.key === method)?.label}
                </span>{" "}
                নম্বরে:{" "}
                <span className="font-mono font-bold text-slate-900">
                  {selectedNumber}
                </span>
              </span>
              <button
                type="button"
                onClick={copyPaymentNumber}
                className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-slate-50"
              >
                {copiedNumber ? "✓ কপি হয়েছে" : "নম্বর কপি করুন"}
              </button>
            </p>
            {/* Send Money 3-step mini-guide — same pattern as
                OrderForm: the number is typed from memory, so spell
                out the flow with a realistic TrxID shape. */}
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
              <li>
                উপরের নম্বরে{" "}
                {amount ? formatTaka(Number(amount)) : "টাকা"} Send Money
                করুন (রিচার্জ নয়)।
              </li>
              <li>SMS বা অ্যাপ থেকে TrxID কপি করুন।</li>
              <li>নিচের ঘরে TrxID বসিয়ে অনুরোধ পাঠান।</li>
            </ol>
            <p className="mt-2 text-xs text-slate-400">
              TrxID দেখতে যেমন: 9HX7K2M4Q1 (১০ অক্ষর)।
            </p>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="trxid" className="mb-1 block text-sm font-bold text-slate-800">
          ট্রানজাকশন আইডি <span className="text-brand-500">*</span>
        </label>
        <input
          id="trxid"
          value={trxId}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) =>
            setTrxId(e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase())
          }
          placeholder="পেমেন্টের পর পাওয়া TrxID লিখুন"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 font-mono uppercase text-slate-900 placeholder:text-slate-400 placeholder:normal-case focus:border-brand-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !anyMethodActive}
        className="w-full rounded-full bg-brand-500 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-50"
      >
        {submitting ? "পাঠানো হচ্ছে…" : "অনুরোধ পাঠান"}
      </button>
    </form>
  );
}
