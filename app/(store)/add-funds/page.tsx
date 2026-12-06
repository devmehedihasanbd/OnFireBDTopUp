import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AddFundsForm from "@/components/AddFundsForm";
import { getCurrentCustomer } from "@/lib/customer-session";
import { loginUrl } from "@/lib/redirect";
import { getDb } from "@/lib/db";
import { getWalletBalance } from "@/lib/wallet";
import { formatTaka } from "@/lib/orders";

export const metadata: Metadata = {
  title: "অ্যাড ফান্ড — On Fire",
  description:
    "আপনার On Fire ওয়ালেটে টাকা যোগ করুন — bKash, Nagad বা Rocket-এ পেমেন্ট করে ট্রানজাকশন আইডি জমা দিন।",
};
import { getSettings, hasAnyPaymentNumber } from "@/lib/settings";

export default async function AddFundsPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginUrl("/add-funds"));
  const settings = await getSettings();

  const db = getDb();
  let balance = 0;
  if (db) {
    try {
      balance = await getWalletBalance(db, customer.id);
    } catch {
      balance = 0;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">অ্যাড ফান্ড</h1>
      <p className="mt-1 text-sm text-slate-500">
        পেমেন্ট নম্বরে টাকা পাঠিয়ে ট্রানজাকশন আইডি জমা দিন — যাচাই শেষে ফান্ড
        যোগ হবে।
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-500 p-5 shadow-lg shadow-brand-500/25">
        <div>
          <p className="text-sm text-white/80">বর্তমান ওয়ালেট ব্যালান্স</p>
          <p className="mt-1 text-3xl font-black text-white">
            {formatTaka(balance)}
          </p>
        </div>
        <p className="text-sm text-white/80">
          যাচাই শেষে এই ব্যালান্সে টাকা যোগ হবে।
        </p>
      </div>
      {!hasAnyPaymentNumber(settings) && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-700">
          পেমেন্ট নম্বর এখনো যোগ করা হয়নি — ফান্ড যোগ করতে সাপোর্টে যোগাযোগ
          করুন।
        </div>
      )}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <AddFundsForm settings={settings} />
      </div>
    </div>
  );
}
