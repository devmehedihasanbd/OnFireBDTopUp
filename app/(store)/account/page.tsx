import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import AvatarEditor from "@/components/AvatarEditor";
import { formatTaka } from "@/lib/orders";
import { getWalletBalance } from "@/lib/wallet";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট — On Fire",
  description: "আপনার On Fire অ্যাকাউন্ট — অর্ডার, ট্রানজাকশন ও অ্যাড ফান্ড।",
};
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { loginUrl } from "@/lib/redirect";

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginUrl("/account"));

  const db = getDb();
  let orderCount = 0;
  let completedCount = 0;
  let balance = 0;
  if (db) {
    try {
      const [total, done, wallet] = await Promise.all([
        db.topUpOrder.count({ where: { customerId: customer.id } }),
        db.topUpOrder.count({
          where: { customerId: customer.id, status: "COMPLETED" },
        }),
        getWalletBalance(db, customer.id),
      ]);
      orderCount = total;
      completedCount = done;
      balance = wallet;
    } catch {
      // no-DB mode: counts stay 0
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">আমার অ্যাকাউন্ট</h1>
          <p className="mt-1 text-sm text-slate-500">
            {customer.name} · <span className="font-mono">{customer.phone}</span>
          </p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-6">
        <AvatarEditor name={customer.name} initialAvatar={customer.avatarImage} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">ওয়ালেট ব্যালান্স</p>
          <p className="mt-1 text-3xl font-black text-brand-500">{formatTaka(balance)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">মোট অর্ডার</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">সম্পন্ন অর্ডার</p>
          <p className="mt-1 text-3xl font-black text-emerald-400">{completedCount}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link
          href="/orders"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500/50"
        >
          <p className="font-bold text-slate-900">আমার অর্ডার →</p>
          <p className="mt-1 text-sm text-slate-500">সব অর্ডারের স্ট্যাটাস দেখুন</p>
        </Link>
        <Link
          href="/transactions"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500/50"
        >
          <p className="font-bold text-slate-900">ট্রানজাকশন →</p>
          <p className="mt-1 text-sm text-slate-500">অ্যাড ফান্ডের হিসাব দেখুন</p>
        </Link>
        <Link
          href="/add-funds"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-500/50"
        >
          <p className="font-bold text-slate-900">অ্যাড ফান্ড →</p>
          <p className="mt-1 text-sm text-slate-500">ওয়ালেটে টাকা যোগ করুন</p>
        </Link>
      </div>
    </div>
  );
}
