"use client";

import { useState } from "react";
import { PAYMENT_METHODS, paymentNumber, paymentActive, type StoreSettings, type PaymentMethodKey } from "@/lib/settings";
import { TRX_ID_PATTERN } from "./OrderForm";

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

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-3xl">✅</p>
        <h2 className="mt-2 text-lg font-black text-white">অনুরোধ পাঠানো হয়েছে!</h2>
        <p className="mt-2 text-sm text-stone-300">
          যাচাই শেষে আপনার অ্যাকাউন্টে ফান্ড যোগ করা হবে। স্ট্যাটাস{" "}
          <a href="/transactions" className="font-bold text-orange-400 hover:underline">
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
        <label htmlFor="amount" className="mb-1 block text-sm font-bold text-stone-200">
          পরিমাণ (টাকা) <span className="text-orange-400">*</span>
        </label>
        <input
          id="amount"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          placeholder="যেমন: 500"
          className="w-full rounded-xl border border-white/15 bg-stone-900 px-4 py-3 text-white placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-bold text-stone-200">
          পেমেন্ট মাধ্যম <span className="text-orange-400">*</span>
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
                    ? "border-orange-500 bg-orange-500/10"
                    : "border-white/15 bg-stone-900 hover:border-white/30"
                } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
              >
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-xs font-black text-white"
                  style={{ backgroundColor: m.color }}
                >
                  {m.label}
                </span>
                <span className="mt-2 block font-mono text-sm font-bold text-white">
                  {num ? num : "নম্বর শীঘ্রই আসছে"}
                </span>
              </button>
            );
          })}
        </div>
        {selectedNumber && (
          <p className="mt-2 rounded-lg bg-stone-900 p-3 text-sm text-stone-300">
            <span className="font-bold text-orange-400">৳{amount || "___"}</span> পাঠান{" "}
            <span className="font-bold text-white">
              {PAYMENT_METHODS.find((m) => m.key === method)?.label}
            </span>{" "}
            নম্বরে:{" "}
            <span className="font-mono font-bold text-white">{selectedNumber}</span>
          </p>
        )}
      </div>

      <div>
        <label htmlFor="trxid" className="mb-1 block text-sm font-bold text-stone-200">
          ট্রানজাকশন আইডি <span className="text-orange-400">*</span>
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
          className="w-full rounded-xl border border-white/15 bg-stone-900 px-4 py-3 font-mono uppercase text-white placeholder:text-stone-500 placeholder:normal-case focus:border-orange-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !anyMethodActive}
        className="w-full rounded-full bg-orange-500 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600 disabled:opacity-50"
      >
        {submitting ? "পাঠানো হচ্ছে…" : "অনুরোধ পাঠান"}
      </button>
    </form>
  );
}
