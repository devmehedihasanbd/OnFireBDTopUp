import Link from "next/link";
import { getDb, isDbConfigured } from "@/lib/db";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS } from "@/lib/orders";

export default async function AdminDashboard() {
  const db = getDb();
  const configured = isDbConfigured();

  let stats = { total: 0, pending: 0, completed: 0, customers: 0, revenue: 0 };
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
      const [total, pending, completed, customers, revenueAgg, recentRows] =
        await Promise.all([
          db.topUpOrder.count(),
          db.topUpOrder.count({ where: { status: "PENDING" } }),
          db.topUpOrder.count({ where: { status: "COMPLETED" } }),
          db.customer.count(),
          db.topUpOrder.aggregate({
            where: { status: "COMPLETED" },
            _sum: { price: true },
          }),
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
      };
      recent = recentRows;
    } catch {
      // no-DB or query error: dashboard shows zeros + the notice below
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Dashboard</h1>
      <p className="mt-1 text-sm text-stone-400">
        On Fire স্টোরের সারসংক্ষেপ — অর্ডার, কাস্টমার ও আয়।
      </p>

      {!configured && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-200">
          DATABASE_URL এখনো সেট করা হয়নি — ড্যাশবোর্ডে শূন্য দেখাচ্ছে।
          ডাটাবেস সংযুক্ত হলে এখানে আসল সংখ্যা দেখা যাবে।
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "মোট অর্ডার", value: stats.total },
          { label: "অপেক্ষমাণ অর্ডার", value: stats.pending },
          { label: "সম্পন্ন অর্ডার", value: stats.completed },
          { label: "কাস্টমার", value: stats.customers },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-white/10 bg-stone-900/60 p-5"
          >
            <p className="text-sm text-stone-400">{c.label}</p>
            <p className="mt-1 text-3xl font-black text-white">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-white/10 bg-stone-900/60 p-5">
        <p className="text-sm text-stone-400">সম্পন্ন অর্ডার থেকে আয়</p>
        <p className="mt-1 text-3xl font-black text-orange-400">
          {formatTaka(stats.revenue)}
        </p>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">সাম্প্রতিক অর্ডার</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-orange-400 hover:underline">
            সব অর্ডার →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-white/15 bg-stone-900/40 p-6 text-center text-sm text-stone-400">
            এখনো কোনো অর্ডার নেই।
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10 bg-stone-900/60">
            {recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-mono font-bold text-white">{o.orderNumber}</span>
                <span className="text-stone-300">
                  {o.packageName} ·{" "}
                  {o.deliveryEmail ? `ইমেইল ${o.deliveryEmail}` : `UID ${o.playerUid}`}
                </span>
                <span className="font-bold text-orange-400">{formatTaka(o.price)}</span>
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-bold text-stone-300">
                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                </span>
                <span className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
