import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatTaka, formatDateTime } from "@/lib/orders";

export const metadata: Metadata = {
  title: "ট্রানজাকশন — On Fire",
  description: "আপনার ওয়ালেটের অ্যাড ফান্ড ও পেমেন্টের হিসাব দেখুন।",
};
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { loginUrl } from "@/lib/redirect";
import { getWalletBalance } from "@/lib/wallet";

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "অপেক্ষমাণ", cls: "bg-amber-500/15 text-amber-600" },
  COMPLETED: { label: "সম্পন্ন", cls: "bg-emerald-500/15 text-emerald-600" },
  REJECTED: { label: "বাতিল", cls: "bg-red-500/15 text-red-600" },
};

const METHOD_LABELS: Record<string, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  WALLET: "ওয়ালেট",
};

export default async function TransactionsPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginUrl("/transactions"));

  const db = getDb();
  let balance = 0;
  let txs: {
    id: string;
    amount: number;
    paymentMethod: string;
    transactionId: string;
    status: string;
    createdAt: Date;
  }[] = [];
  if (db) {
    try {
      const [wallet, rows] = await Promise.all([
        getWalletBalance(db, customer.id),
        db.transaction.findMany({
          where: { customerId: customer.id },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            amount: true,
            paymentMethod: true,
            transactionId: true,
            status: true,
            createdAt: true,
          },
        }),
      ]);
      balance = wallet;
      txs = rows;
    } catch {
      txs = [];
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">আমার ট্রানজাকশন</h1>
      <p className="mt-1 text-sm text-slate-500">
        অ্যাড ফান্ডের অনুরোধ, ওয়ালেট পেমেন্ট ও স্ট্যাটাস এখানে দেখা যাবে।
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-500 p-5 shadow-lg shadow-brand-500/25">
        <div>
          <p className="text-sm text-white/80">বর্তমান ওয়ালেট ব্যালান্স</p>
          <p className="mt-1 text-3xl font-black text-white">
            {formatTaka(balance)}
          </p>
        </div>
        <Link
          href="/add-funds"
          className="flex min-h-11 items-center rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-600 shadow hover:bg-slate-50"
        >
          + অ্যাড মানি
        </Link>
      </div>
      {txs.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          এখনো কোনো ট্রানজাকশন নেই।{" "}
          <Link href="/add-funds" className="font-bold text-brand-500 hover:underline">
            ফান্ড যোগ করুন →
          </Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {txs.map((t) => {
            const s = STATUS_LABELS[t.status] ?? STATUS_LABELS.PENDING;
            // A wallet payment is a negative-amount Transaction whose
            // transactionId is the order number — show the order,
            // never a TrxID that does not exist.
            const isWalletPayment =
              t.paymentMethod === "WALLET" && t.amount < 0;
            return (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p
                    className={`font-bold ${isWalletPayment ? "text-red-600" : "text-emerald-600"}`}
                  >
                    {isWalletPayment
                      ? `− ${formatTaka(Math.abs(t.amount))}`
                      : `+ ${formatTaka(t.amount)}`}
                  </p>
                  <p className="text-sm text-slate-500">
                    {isWalletPayment ? (
                      <>
                        ওয়ালেট পেমেন্ট · অর্ডার:{" "}
                        <span className="font-mono">{t.transactionId}</span>
                      </>
                    ) : (
                      <>
                        {METHOD_LABELS[t.paymentMethod] ?? t.paymentMethod} · TrxID:{" "}
                        <span className="font-mono">{t.transactionId}</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">{formatDateTime(t.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.cls}`}>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
