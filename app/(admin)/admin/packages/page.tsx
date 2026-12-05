import { getAllPackages, CATEGORY_LABELS, type Pack } from "@/lib/packages";
import { createPackage, updatePackage, deletePackage } from "@/lib/admin-actions";
import AdminForm from "@/components/AdminForm";
import { formatTaka } from "@/lib/orders";

const CATEGORIES = ["DIAMOND", "LIKE", "WEEKLY", "MONTHLY", "PASS", "OFFER", "AI"] as const;

function PackageRow({ pack }: { pack: Pack }) {
  return (
    <details className="rounded-2xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="font-bold text-slate-900">
          {pack.name}{" "}
          <span className="text-sm font-medium text-slate-500">
            · {CATEGORY_LABELS[pack.category]}
          </span>
        </span>
        <span className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500">
            {pack.stock <= 0 ? (
              <span className="text-red-500">Out of Stock</span>
            ) : (
              `✓ ${pack.stock.toLocaleString("en-IN")} avail.`
            )}
          </span>
          {pack.bestDeal && (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600">
              Best Deal
            </span>
          )}
          <span className="font-black text-brand-500">{formatTaka(pack.price)}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              pack.active ? "bg-emerald-500/15 text-emerald-600" : "bg-stone-500/20 text-slate-500"
            }`}
          >
            {pack.active ? "চালু" : "বন্ধ"}
          </span>
        </span>
      </summary>
      <AdminForm action={updatePackage.bind(null, pack.id)} className="space-y-3 border-t border-slate-200 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-slate-500">নাম</span>
            <input
              name="name"
              defaultValue={pack.name}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">স্লাগ (পরিবর্তন করা যাবে না)</span>
            <input
              defaultValue={pack.slug}
              disabled
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-slate-400"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">দাম (৳)</span>
            <input
              name="price"
              type="number"
              min={0}
              defaultValue={pack.price}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">পুরনো দাম (৳, ঐচ্ছিক)</span>
            <input
              name="oldPrice"
              type="number"
              min={0}
              defaultValue={pack.oldPrice ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ডায়মন্ড সংখ্যা (ঐচ্ছিক)</span>
            <input
              name="diamonds"
              type="number"
              min={0}
              defaultValue={pack.diamonds ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ব্যাজ (ঐচ্ছিক)</span>
            <input
              name="badge"
              defaultValue={pack.badge ?? ""}
              placeholder="যেমন: জনপ্রিয়"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ক্যাটাগরি</span>
            <select
              name="category"
              defaultValue={pack.category}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ক্রম</span>
            <input
              name="sortOrder"
              type="number"
              defaultValue={pack.sortOrder}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">স্টক (০ হলে Out of Stock দেখাবে)</span>
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={pack.stock}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-slate-500">বিবরণ</span>
          <textarea
            name="description"
            rows={2}
            defaultValue={pack.description}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            name="active"
            defaultChecked={pack.active}
            className="h-4 w-4 accent-brand-500"
          />
          স্টোরে দেখাবে (চালু)
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            name="bestDeal"
            defaultChecked={pack.bestDeal}
            className="h-4 w-4 accent-brand-500"
          />
          Best Deals পেজে দেখাবে (শুধু Best Deals তালিকায়)
        </label>
        <button
          type="submit"
          className="rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white hover:bg-brand-600"
        >
          সংরক্ষণ করুন
        </button>
      </AdminForm>
      <div className="border-t border-slate-200 px-4 py-3">
        <AdminForm
          action={deletePackage.bind(null, pack.id)}
          confirm="এই প্যাকটি মুছে ফেলতে চান? অর্ডার থাকলে প্যাকটি মুছবে না — শুধু বন্ধ হয়ে যাবে।"
        >
          <button
            type="submit"
            className="rounded-full border border-red-500/40 bg-red-500/10 px-5 py-2 text-sm font-bold text-red-600 hover:bg-red-500/20"
          >
            মুছুন
          </button>
        </AdminForm>
      </div>
    </details>
  );
}

export default async function AdminPackagesPage() {
  const packs = await getAllPackages();

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-900">Packages</h1>
      <p className="mt-1 text-sm text-slate-500">
        প্যাক যোগ, সম্পাদনা ও চালু/বন্ধ করুন — পরিবর্তন স্টোরে সাথে সাথে দেখা
        যাবে।
      </p>

      <details className="mt-6 rounded-2xl border border-brand-500/30 bg-brand-500/5">
        <summary className="cursor-pointer px-4 py-3 font-bold text-brand-400">
          + নতুন প্যাক যোগ করুন
        </summary>
        <AdminForm action={createPackage} className="space-y-3 border-t border-slate-200 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-slate-500">নাম *</span>
              <input
                name="name"
                required
                placeholder="যেমন: 100 Diamonds"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">স্লাগ * (ছোট হাতের অক্ষর ও -)</span>
              <input
                name="slug"
                required
                placeholder="যেমন: 100-diamonds"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">দাম (৳) *</span>
              <input
                name="price"
                type="number"
                min={0}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">ক্যাটাগরি</span>
              <select
                name="category"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">ডায়মন্ড সংখ্যা (ঐচ্ছিক)</span>
              <input
                name="diamonds"
                type="number"
                min={0}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">ব্যাজ (ঐচ্ছিক)</span>
              <input
                name="badge"
                placeholder="যেমন: জনপ্রিয়"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">স্টক (০ হলে Out of Stock দেখাবে)</span>
              <input
                name="stock"
                type="number"
                min={0}
                defaultValue={0}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-slate-500">বিবরণ</span>
            <textarea
              name="description"
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" name="active" defaultChecked className="h-4 w-4 accent-brand-500" />
            স্টোরে দেখাবে (চালু)
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" name="bestDeal" className="h-4 w-4 accent-brand-500" />
            Best Deals পেজে দেখাবে (শুধু Best Deals তালিকায়)
          </label>
          <button
            type="submit"
            className="rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white hover:bg-brand-600"
          >
            প্যাক যোগ করুন
          </button>
        </AdminForm>
      </details>

      <div className="mt-6 space-y-3">
        {packs.map((p) => (
          <PackageRow key={p.id} pack={p} />
        ))}
      </div>
    </div>
  );
}
