import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AddFundsForm from "@/components/AddFundsForm";
import { getCurrentCustomer } from "@/lib/customer-session";
import { loginUrl } from "@/lib/redirect";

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

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">অ্যাড ফান্ড</h1>
      <p className="mt-1 text-sm text-slate-500">
        পেমেন্ট নম্বরে টাকা পাঠিয়ে ট্রানজাকশন আইডি জমা দিন — যাচাই শেষে ফান্ড
        যোগ হবে।
      </p>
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
