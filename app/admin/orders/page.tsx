import Link from "next/link";
import { updateOrderStatus } from "@/lib/admin-actions";
import { getDb } from "@/lib/db";
import { formatTaka, formatDateTime, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/orders";
import type { OrderStatus } from "@prisma/client";

const METHOD_LABELS: Record<string, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  WALLET: "ওয়ালেট",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = (["PENDING", "COMPLETED", "CANCELLED"] as OrderStatus[]).includes(
    status as OrderStatus
  )
    ? (status as OrderStatus)
    : undefined;

  const db = getDb();
  let orders: {
    id: string;
    orderNumber: string;
    packageName: string;
    price: number;
    quantity: number;
    playerUid: string | null;
    deliveryEmail: string | null;
    playerNickname: string | null;
    paymentMethod: string;
    transactionId: string | null;
    status: string;
    paymentStatus: string;
    createdAt: Date;
    package: { category: string };
  }[] = [];
  if (db) {
    try {
      orders = await db.topUpOrder.findMany({
        where: filter ? { status: filter } : undefined,
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          orderNumber: true,
          packageName: true,
          price: true,
          quantity: true,
          playerUid: true,
          deliveryEmail: true,
          playerNickname: true,
          paymentMethod: true,
          transactionId: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
          package: { select: { category: true } },
        },
      });
    } catch {
      orders = [];
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Orders</h1>
      <div className="mt-4 flex gap-2">
        {[
          { label: "সব", href: "/admin/orders" },
          { label: "অপেক্ষমাণ", href: "/admin/orders?status=PENDING" },
          { label: "সম্পন্ন", href: "/admin/orders?status=COMPLETED" },
          { label: "বাতিল", href: "/admin/orders?status=CANCELLED" },
        ].map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              (t.href.includes("status=") ? t.href.endsWith(status ?? "") : !filter)
                ? "bg-orange-500 text-white"
                : "bg-white/5 text-stone-300 hover:bg-white/10"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-white/15 bg-stone-900/40 p-6 text-center text-sm text-stone-400">
          কোনো অর্ডার পাওয়া যায়নি।
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-white/10 bg-stone-900/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-white">{o.orderNumber}</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    o.status === "COMPLETED"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : o.status === "CANCELLED"
                        ? "bg-red-500/15 text-red-300"
                        : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                </span>
              </div>
              <div className="mt-2 grid gap-1 text-sm text-stone-300 sm:grid-cols-2">
                <p>
                  প্যাক: <span className="font-bold text-white">{o.packageName}</span>
                  {o.quantity > 1 ? ` × ${o.quantity}` : ""} ·{" "}
                  <span className="font-bold text-orange-400">{formatTaka(o.price)}</span>
                </p>
                <p>
                  {o.deliveryEmail ? (
                    <>
                      ইমেইল: <span className="font-mono break-all">{o.deliveryEmail}</span>
                    </>
                  ) : (
                    <>
                      UID: <span className="font-mono">{o.playerUid}</span>
                      {o.playerNickname ? ` (${o.playerNickname})` : ""}
                    </>
                  )}
                </p>
                <p>
                  পেমেন্ট: {METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod} ·{" "}
                  {PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}
                </p>
                <p>
                  {o.paymentMethod === "WALLET" ? (
                    <>ওয়ালেট থেকে কাটা হয়েছে · পরিশোধিত</>
                  ) : (
                    <>
                      TrxID:{" "}
                      <span className="font-mono">{o.transactionId ?? "—"}</span>
                    </>
                  )}
                </p>
              </div>
              <p className="mt-1 text-xs text-stone-500">{formatDateTime(o.createdAt)}</p>

              {o.status === "PENDING" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <form action={updateOrderStatus.bind(null, o.id, "COMPLETED", "PAID")}>
                    <button
                      type="submit"
                      className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      ✓ সম্পন্ন করুন (
                      {o.package.category === "AI"
                        ? "অ্যাকসেস পাঠানো হয়েছে"
                        : o.package.category === "LIKE"
                          ? "লাইক পাঠানো হয়েছে"
                          : "ডায়মন্ড পাঠানো হয়েছে"}
                      )
                    </button>
                  </form>
                  <form action={updateOrderStatus.bind(null, o.id, "CANCELLED", undefined)}>
                    <button
                      type="submit"
                      className="rounded-full bg-red-500/80 px-4 py-2 text-xs font-bold text-white hover:bg-red-600"
                    >
                      বাতিল করুন
                    </button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
