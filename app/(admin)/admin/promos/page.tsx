import { getDb } from "@/lib/db";
import { createPromo, togglePromo, deletePromo } from "@/lib/admin-actions";
import AdminForm from "@/components/AdminForm";
import type { Promo } from "@prisma/client";

/**
 * Promo (coupon) codes — the owner creates them here; nothing is
 * hardcoded. A code gives a percent discount on the order subtotal
 * and is validated server-side at checkout.
 */
function PromoRow({ promo }: { promo: Promo }) {
  const expired =
    promo.expiresAt && promo.expiresAt.getTime() < Date.now();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-black text-slate-900">
            {promo.code}
          </p>
          <p className="text-sm text-slate-500">
            {promo.discountPercent}% ছাড়
            {promo.maxUses !== null
              ? ` · ব্যবহার ${promo.usedCount}/${promo.maxUses}`
              : promo.usedCount > 0
                ? ` · ব্যবহার ${promo.usedCount}`
                : ""}
            {promo.expiresAt
              ? ` · মেয়াদ ${promo.expiresAt.toLocaleDateString("bn-BD")}`
              : " · মেয়াদ নেই"}
          </p>
        </div>
        <span className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              expired
                ? "bg-red-500/15 text-red-600"
                : promo.active
                  ? "bg-emerald-500/15 text-emerald-600"
                  : "bg-stone-500/20 text-slate-500"
            }`}
          >
            {expired ? "মেয়াদ শেষ" : promo.active ? "চালু" : "বন্ধ"}
          </span>
          <AdminForm action={togglePromo.bind(null, promo.id, !promo.active)}>
            <button
              type="submit"
              className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              {promo.active ? "বন্ধ করুন" : "চালু করুন"}
            </button>
          </AdminForm>
          <AdminForm
            action={deletePromo.bind(null, promo.id)}
            confirm="এই কুপন কোডটি মুছে ফেলতে চান?"
          >
            <button
              type="submit"
              className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              মুছুন
            </button>
          </AdminForm>
        </span>
      </div>
    </div>
  );
}

export default async function PromosPage() {
  const db = getDb();
  const promos = db
    ? await db.promo
        .findMany({ orderBy: { createdAt: "desc" } })
        .catch(() => [])
    : [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-black text-slate-900">🎟 কুপন কোড (Promos)</h1>
      <p className="text-sm text-slate-500">
        এখানে কোড বানালে গ্রাহকরা চেকআউটে "HAVE A COUPON CODE?" ঘরে কোড
        দিয়ে ছাড় পাবেন। কোনো কোড আগে থেকে দেওয়া নেই — আপনি যেটা বানাবেন
        শুধু সেটাই চলবে।
      </p>

      <AdminForm
        action={createPromo}
        className="rounded-2xl border border-slate-200 bg-white p-4"
      >
        <h2 className="font-bold text-slate-900">নতুন কুপন কোড</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="text-slate-500">কোড * (যেমন ONFIRE10)</span>
            <input
              name="code"
              required
              maxLength={20}
              autoCapitalize="characters"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono uppercase text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ছাড় % * (১–১০০)</span>
            <input
              name="discountPercent"
              type="number"
              min={1}
              max={100}
              required
              placeholder="10"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">মেয়াদ শেষ (ঐচ্ছিক)</span>
            <input
              name="expiresAt"
              type="date"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">সর্বোচ্চ ব্যবহার (ঐচ্ছিক — খালি রাখলে সীমাহীন)</span>
            <input
              name="maxUses"
              type="number"
              min={1}
              placeholder="যেমন: 100"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-3 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600"
        >
          + কোড বানান
        </button>
      </AdminForm>

      <div className="space-y-3">
        {promos.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            এখনো কোনো কুপন কোড নেই — উপরের ফরম থেকে প্রথম কোডটি বানান।
          </p>
        )}
        {promos.map((promo) => (
          <PromoRow key={promo.id} promo={promo} />
        ))}
      </div>
    </div>
  );
}
