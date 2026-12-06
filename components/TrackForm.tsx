"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Spinner from "@/components/Spinner";
import { RECENT_ORDERS_KEY } from "@/components/OrderForm";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/orders";

interface TrackedOrder {
  orderNumber: string;
  packageName: string;
  price: number;
  quantity?: number;
  playerUid: string | null;
  paymentMethod: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
  package: { category: string };
}

const METHOD_LABELS: Record<string, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  WALLET: "ওয়ালেট",
};

export default function TrackForm() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const autoLookedUp = useRef(false);
  // Order numbers this device placed (saved by OrderForm after a
  // successful guest order) — offered back as quick links.
  const [recentOrders, setRecentOrders] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_ORDERS_KEY);
      const list: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        setRecentOrders(
          list.filter((n): n is string => typeof n === "string").slice(0, 5)
        );
      }
    } catch {
      setRecentOrders([]);
    }
  }, []);

  const lookupByNumber = useCallback(async (num: string) => {
    const clean = num.trim().toUpperCase();
    if (!clean) {
      setError("অর্ডার নম্বর দিন।");
      return;
    }
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/track?order=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "অর্ডার খুঁজে পাওয়া যায়নি।");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }, []);

  // Arriving from an order-success page (?order=OF-…) looks the order up
  // straight away instead of waiting for a tap on "খুঁজুন".
  useEffect(() => {
    const initial = searchParams.get("order");
    if (initial && !autoLookedUp.current) {
      autoLookedUp.current = true;
      lookupByNumber(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    await lookupByNumber(orderNumber);
  }

  return (
    <div>
      <form onSubmit={lookup} className="flex gap-2">
        <label htmlFor="track-order-number" className="sr-only">
          অর্ডার নম্বর
        </label>
        <input
          id="track-order-number"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="যেমন: OF-ABCDEFGH"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 font-mono text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {loading && <Spinner />}
          {loading ? "খুঁজছি…" : "খুঁজুন"}
        </button>
      </form>

      {recentOrders.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold text-slate-500">
            সাম্প্রতিক অর্ডার:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {recentOrders.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setOrderNumber(num);
                  lookupByNumber(num);
                }}
                className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1.5 font-mono text-xs font-bold text-brand-700 hover:bg-brand-500/20"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {order && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-lg font-black text-slate-900">{order.orderNumber}</p>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                order.status === "COMPLETED"
                  ? "bg-emerald-500/15 text-emerald-600"
                  : order.status === "CANCELLED"
                    ? "bg-red-500/15 text-red-600"
                    : "bg-amber-500/15 text-amber-600"
              }`}
            >
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">প্যাক</dt>
              <dd className="font-bold text-slate-900">
                {order.packageName}
                {order.quantity && order.quantity > 1 ? ` × ${order.quantity}` : ""}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">দাম</dt>
              <dd className="font-bold text-brand-500">{formatTaka(order.price)}</dd>
            </div>
            {order.playerUid && (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Free Fire UID</dt>
                <dd className="font-mono text-slate-900">{order.playerUid}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">পেমেন্ট</dt>
              <dd className="text-slate-900">
                {METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod} ·{" "}
                {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">অর্ডারের সময়</dt>
              <dd className="text-slate-900">{formatDateTime(order.createdAt)}</dd>
            </div>
          </dl>
          {order.status === "PENDING" && (
            <p className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-700">
              {order.paymentMethod === "WALLET"
                ? "ওয়ালেট থেকে পেমেন্ট সম্পন্ন হয়েছে — ডেলিভারি প্রস্তুত হচ্ছে।"
                : order.package.category === "AI"
                  ? "আপনার অর্ডারটি যাচাই করা হচ্ছে। পেমেন্ট যাচাই শেষে AI টুলের অ্যাকসেস আপনার ইমেইলে পাঠানো হবে।"
                  : order.package.category === "LIKE"
                    ? "আপনার অর্ডারটি যাচাই করা হচ্ছে। পেমেন্ট যাচাই শেষে লাইক আপনার প্রোফাইলে যাবে।"
                    : "আপনার অর্ডারটি যাচাই করা হচ্ছে। পেমেন্ট যাচাই শেষে ডায়মন্ড পাঠানো হবে।"}
            </p>
          )}
          {order.status === "COMPLETED" && (
            <p className="mt-4 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700">
              {order.package.category === "AI"
                ? "অ্যাকসেস আপনার ইমেইলে পাঠানো হয়েছে — ইনবক্স (আর স্প্যাম ফোল্ডারটাও) চেক করে দেখুন।"
                : order.package.category === "LIKE"
                  ? "লাইক পাঠানো সম্পন্ন হয়েছে — গেমে আপনার প্রোফাইলে চেক করে দেখুন।"
                  : "ডায়মন্ড পাঠানো সম্পন্ন হয়েছে — গেমে চেক করে দেখুন।"}
            </p>
          )}
          {order.status === "CANCELLED" && (
            <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-700">
              অর্ডারটি বাতিল হয়েছে। কেন বাতিল হয়েছে জানতে অর্ডার নম্বরসহ
              সাপোর্টে যোগাযোগ করুন।
            </p>
          )}
        </div>
      )}
    </div>
  );
}
