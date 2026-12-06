import Link from "next/link";
import { getDb, isDbConfigured } from "@/lib/db";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS } from "@/lib/orders";

export default async function AdminDashboard() {
  const db = getDb();
  const configured = isDbConfigured();

  let stats = { total: 0, pending: 0, completed: 0, customers: 0, revenue: 0, pendingAddFunds: 0 };
  let recent: {
    id: string;
    orderNumber: string;
    packageName: string;
    price: number;
    playerUid: string | null;
    deliveryEmail: string | null;
    status: string;
    createdAt: Date;
  }[] = [];

  if (db) {
    try {
      const [total, pending, completed, customers, revenueAgg, pendingAddFunds, recentRows] =
        await Promise.all([
          db.topUpOrder.count(),
          db.topUpOrder.count({ where: { status: "PENDING" } }),
          db.topUpOrder.count({ where: { status: "COMPLETED" } }),
          db.customer.count(),
          db.topUpOrder.aggregate({
            where: { status: "COMPLETED" },
            _sum: { price: true },
          }),
          db.transaction.count({ where: { status: "PENDING" } }),
          db.topUpOrder.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: {
              id: true,
              orderNumber: true,
              packageName: true,
              price: true,
              playerUid: true,
              deliveryEmail: true,
              status: true,
              createdAt: true,
            },
          }),
        ]);
      stats = {
        total,
        pending,
        completed,
        customers,
        revenue: revenueAgg._sum.price ?? 0,
        pendingAddFunds,
      };
      recent = recentRows;
    } catch {
      // no-DB or query error: dashboard shows zeros + the notice below
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-900">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">
        On Fire স্টোরের সারসংক্ষেপ — অর্ডার, কাস্টমার, অ্যাড ফান্ড ও আয়।
      </p>

      {!configured && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-700">
          DATABASE_URL এখনো সেট করা হয়নি — ড্যাশবোর্ডে শূন্য দেখাচ্ছে।
          ডাটাবেস সংযুক্ত হলে এখানে আসল সংখ্যা দেখা যাবে।
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {(
          [
            { label: "মোট অর্ডার", value: stats.total },
            { label: "অপেক্ষমাণ অর্ডার", value: stats.pending },
            { label: "সম্পন্ন অর্ডার", value: stats.completed },
            { label: "কাস্টমার", value: stats.customers },
            {
              label: "অপেক্ষমাণ অ্যাড ফান্ড",
              value: stats.pendingAddFunds,
              href: "/admin/payments",
            },
          ] as { label: string; value: number; href?: string }[]
        ).map((c) => {
          const body = (
            <>
              <p className="text-sm text-slate-500">{c.label}</p>
              <p
                className={`mt-1 text-3xl font-black ${
                  c.href && c.value > 0 ? "text-brand-500" : "text-slate-900"
                }`}
              >
                {c.value}
              </p>
            </>
          );
          const cardClass =
            "rounded-2xl border border-slate-200 bg-white p-5";
          // The Add-Funds card links to the approval queue so money
          // waiting for confirmation is one tap away.
          return c.href ? (
            <Link
              key={c.label}
              href={c.href}
              className={`${cardClass} transition hover:border-brand-500/50 hover:shadow-sm`}
            >
              {body}
              <p className="mt-2 text-xs font-bold text-brand-500">
                পেমেন্ট দেখুন →
              </p>
            </Link>
          ) : (
            <div key={c.label} className={cardClass}>
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">সম্পন্ন অর্ডার থেকে আয়</p>
        <p className="mt-1 text-3xl font-black text-brand-500">
          {formatTaka(stats.revenue)}
        </p>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">সাম্প্রতিক অর্ডার</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-brand-500 hover:underline">
            সব অর্ডার →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            এখনো কোনো অর্ডার নেই।
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-mono font-bold text-slate-900">{o.orderNumber}</span>
                <span className="text-slate-600">
                  {o.packageName} ·{" "}
                  {o.deliveryEmail ? `ইমেইল ${o.deliveryEmail}` : `UID ${o.playerUid}`}
                </span>
                <span className="font-bold text-brand-500">{formatTaka(o.price)}</span>
                <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                </span>
                <span className="text-xs text-slate-400">{formatDateTime(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
