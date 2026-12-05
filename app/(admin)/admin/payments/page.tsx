import { getSettings, PAYMENT_METHODS, type PaymentMethodKey } from "@/lib/settings";
import { savePaymentSettings, updateTransactionStatus } from "@/lib/admin-actions";
import AdminForm from "@/components/AdminForm";
import { getDb } from "@/lib/db";
import { formatTaka, formatDateTime } from "@/lib/orders";

const NUMBER_KEYS: Record<PaymentMethodKey, "payment_bkash_number" | "payment_nagad_number" | "payment_rocket_number"> = {
  bkash: "payment_bkash_number",
  nagad: "payment_nagad_number",
  rocket: "payment_rocket_number",
};
const ACTIVE_KEYS: Record<PaymentMethodKey, "payment_bkash_active" | "payment_nagad_active" | "payment_rocket_active"> = {
  bkash: "payment_bkash_active",
  nagad: "payment_nagad_active",
  rocket: "payment_rocket_active",
};

export default async function AdminPaymentsPage() {
  const settings = await getSettings();
  const db = getDb();
  let pendingTx: {
    id: string;
    amount: number;
    paymentMethod: string;
    transactionId: string;
    status: string;
    createdAt: Date;
    customer: { name: string; phone: string };
  }[] = [];
  if (db) {
    try {
      pendingTx = await db.transaction.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          amount: true,
          paymentMethod: true,
          transactionId: true,
          status: true,
          createdAt: true,
          customer: { select: { name: true, phone: true } },
        },
      });
    } catch {
      pendingTx = [];
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-900">Payments</h1>
      <p className="mt-1 text-sm text-slate-500">
        bKash, Nagad ও Rocket নম্বর এখানে বসান — অর্ডার ও অ্যাড ফান্ড পাতায়
        এই নম্বরগুলোই দেখাবে। নম্বর খালি থাকলে কাস্টমার "শীঘ্রই আসছে" দেখবে।
      </p>

      <AdminForm
        action={savePaymentSettings}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        {PAYMENT_METHODS.map((m) => {
          const numKey = NUMBER_KEYS[m.key];
          const actKey = ACTIVE_KEYS[m.key];
          const number =
            m.key === "bkash"
              ? settings.paymentBkashNumber
              : m.key === "nagad"
                ? settings.paymentNagadNumber
                : settings.paymentRocketNumber;
          const active =
            m.key === "bkash"
              ? settings.paymentBkashActive
              : m.key === "nagad"
                ? settings.paymentNagadActive
                : settings.paymentRocketActive;
          return (
            <div key={m.key} className="flex flex-wrap items-end gap-3">
              <span
                className="rounded-full px-3 py-1 text-xs font-black text-slate-900"
                style={{ backgroundColor: m.color }}
              >
                {m.label}
              </span>
              <label className="min-w-52 flex-1 text-sm">
                <span className="text-slate-500">Send Money নম্বর</span>
                <input
                  name={numKey}
                  defaultValue={number}
                  placeholder="01XXXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2 pb-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name={actKey}
                  defaultChecked={active}
                  className="h-4 w-4 accent-brand-500"
                />
                চালু
              </label>
            </div>
          );
        })}
        <button
          type="submit"
          className="rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white hover:bg-brand-600"
        >
          সংরক্ষণ করুন
        </button>
      </AdminForm>

      <h2 className="mt-8 text-lg font-bold text-slate-900">
        অপেক্ষমাণ অ্যাড ফান্ড অনুরোধ ({pendingTx.length})
      </h2>
      {pendingTx.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          কোনো অপেক্ষমাণ অনুরোধ নেই।
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {pendingTx.map((t) => (
            <li key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-slate-900">
                  {t.customer.name} · <span className="font-mono">{t.customer.phone}</span>
                </span>
                <span className="font-black text-brand-500">{formatTaka(t.amount)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {t.paymentMethod} · TrxID: <span className="font-mono text-slate-900">{t.transactionId}</span>
                {" · "}
                {formatDateTime(t.createdAt)}
              </p>
              <div className="mt-3 flex gap-2">
                <AdminForm action={updateTransactionStatus.bind(null, t.id, "COMPLETED")}>
                  <button
                    type="submit"
                    className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                  >
                    ✓ নিশ্চিত করুন
                  </button>
                </AdminForm>
                <AdminForm action={updateTransactionStatus.bind(null, t.id, "REJECTED")}>
                  <button
                    type="submit"
                    className="rounded-full bg-red-500/80 px-4 py-2 text-xs font-bold text-white hover:bg-red-600"
                  >
                    বাতিল করুন
                  </button>
                </AdminForm>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
