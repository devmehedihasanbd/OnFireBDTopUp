import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import AvatarEditor from "@/components/AvatarEditor";
import EditNameForm from "@/components/EditNameForm";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { formatTaka, formatDateTime } from "@/lib/orders";
import { getWalletBalance } from "@/lib/wallet";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট — On Fire",
  description: "আপনার On Fire অ্যাকাউন্ট — অর্ডার, ট্রানজাকশন ও অ্যাড ফান্ড।",
};
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { loginUrl } from "@/lib/redirect";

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

/** Member-since date from the real Customer.createdAt. */
function formatMemberSince(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginUrl("/account"));

  const db = getDb();
  let orderCount = 0;
  let completedCount = 0;
  let balance = 0;
  let recentTxs: {
    id: string;
    amount: number;
    paymentMethod: string;
    transactionId: string;
    status: string;
    createdAt: Date;
  }[] = [];
  if (db) {
    try {
      const [total, done, wallet, txs] = await Promise.all([
        db.topUpOrder.count({ where: { customerId: customer.id } }),
        db.topUpOrder.count({
          where: { customerId: customer.id, status: "COMPLETED" },
        }),
        getWalletBalance(db, customer.id),
        db.transaction.findMany({
          where: { customerId: customer.id },
          orderBy: { createdAt: "desc" },
          take: 3,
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
      orderCount = total;
      completedCount = done;
      balance = wallet;
      recentTxs = txs;
    } catch {
      // no-DB mode: counts stay 0
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-slate-900">আমার অ্যাকাউন্ট</h1>
        <LogoutButton />
      </div>

      {/* Profile card: avatar + name + phone + member-since. */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <p className="text-xl font-black text-slate-900">{customer.name}</p>
          <p className="mt-0.5 text-sm text-slate-500">
            <span className="font-mono">{customer.phone}</span>
            {" · "}সদস্য {formatMemberSince(customer.createdAt)} থেকে
          </p>
        </div>
        <div className="mt-4">
          <AvatarEditor name={customer.name} initialAvatar={customer.avatarImage} />
        </div>
      </div>

      {/* Balance card with a prominent Add Money CTA. */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-500 p-5 shadow-lg shadow-brand-500/25">
        <div>
          <p className="text-sm text-white/80">ওয়ালেট ব্যালান্স</p>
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

      {/* Stats row: real order counts. */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">মোট অর্ডার</p>
          <p className="mt-1 text-3xl font-black text-slate-900">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">সম্পন্ন অর্ডার</p>
          <p className="mt-1 text-3xl font-black text-emerald-400">
            {completedCount}
          </p>
        </div>
      </div>

      {/* Quick links. */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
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

      {/* Recent transactions preview (last 3 real rows). */}
      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-slate-900">
            সাম্প্রতিক ট্রানজাকশন
          </h2>
          <Link
            href="/transactions"
            className="text-sm font-bold text-brand-500 hover:underline"
          >
            সব দেখুন →
          </Link>
        </div>
        {recentTxs.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            এখনো কোনো ট্রানজাকশন নেই।{" "}
            <Link
              href="/add-funds"
              className="font-bold text-brand-500 hover:underline"
            >
              ফান্ড যোগ করুন →
            </Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {recentTxs.map((t) => {
              const s = STATUS_LABELS[t.status] ?? STATUS_LABELS.PENDING;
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
                          {METHOD_LABELS[t.paymentMethod] ?? t.paymentMethod}{" "}
                          · TrxID:{" "}
                          <span className="font-mono">{t.transactionId}</span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDateTime(t.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${s.cls}`}
                  >
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Account settings: edit name + change password. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-black text-slate-900">নাম বদলান</h2>
          <div className="mt-3">
            <EditNameForm key={customer.name} initialName={customer.name} />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-black text-slate-900">
            পাসওয়ার্ড বদলান
          </h2>
          <div className="mt-3">
            <ChangePasswordForm />
          </div>
        </div>
      </div>
    </div>
  );
}
