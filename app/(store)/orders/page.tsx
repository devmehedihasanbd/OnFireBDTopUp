import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS } from "@/lib/orders";

export const metadata: Metadata = {
  title: "আমার অর্ডার — On Fire",
  description: "আপনার সব Free Fire টপ-আপ অর্ডারের স্ট্যাটাস দেখুন।",
};
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { loginUrl } from "@/lib/redirect";

export default async function MyOrdersPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginUrl("/orders"));

  const db = getDb();
  let orders: {
    id: string;
    orderNumber: string;
    packageName: string;
    price: number;
    quantity: number;
    playerUid: string | null;
    deliveryEmail: string | null;
    status: string;
    createdAt: Date;
  }[] = [];
  if (db) {
    try {
      orders = await db.topUpOrder.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          packageName: true,
          price: true,
          quantity: true,
          playerUid: true,
          deliveryEmail: true,
          status: true,
          createdAt: true,
        },
      });
    } catch {
      orders = [];
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">আমার অর্ডার</h1>
      {orders.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          এখনো কোনো অর্ডার নেই।{" "}
          <Link href="/#topup" className="font-bold text-brand-500 hover:underline">
            প্রথম অর্ডার করুন →
          </Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li
              key={o.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/track?order=${o.orderNumber}`}
                  className="font-mono font-bold text-slate-900 hover:text-brand-500"
                >
                  {o.orderNumber}
                </Link>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    o.status === "COMPLETED"
                      ? "bg-emerald-500/15 text-emerald-600"
                      : o.status === "CANCELLED"
                        ? "bg-red-500/15 text-red-600"
                        : "bg-amber-500/15 text-amber-600"
                  }`}
                >
                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {o.packageName}
                {o.quantity > 1 ? ` × ${o.quantity}` : ""} ·{" "}
                {o.deliveryEmail ? `ইমেইল ${o.deliveryEmail}` : `UID ${o.playerUid}`}
              </p>
              <p className="mt-1 text-sm">
                <span className="font-bold text-brand-500">{formatTaka(o.price)}</span>
                <span className="text-slate-400"> · {formatDateTime(o.createdAt)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
