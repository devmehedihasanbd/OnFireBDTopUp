import { getAllPackages, CATEGORY_LABELS, type Pack } from "@/lib/packages";
import { createPackage, updatePackage, deletePackage } from "@/lib/admin-actions";
import { formatTaka } from "@/lib/orders";

const CATEGORIES = ["DIAMOND", "LIKE", "WEEKLY", "MONTHLY", "PASS", "OFFER", "AI"] as const;

function PackageRow({ pack }: { pack: Pack }) {
  return (
    <details className="rounded-2xl border border-white/10 bg-stone-900/60">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="font-bold text-white">
          {pack.name}{" "}
          <span className="text-sm font-medium text-stone-400">
            · {CATEGORY_LABELS[pack.category]}
          </span>
        </span>
        <span className="flex items-center gap-3">
          <span className="font-black text-orange-400">{formatTaka(pack.price)}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              pack.active ? "bg-emerald-500/15 text-emerald-300" : "bg-stone-500/20 text-stone-400"
            }`}
          >
            {pack.active ? "চালু" : "বন্ধ"}
          </span>
        </span>
      </summary>
      <form action={updatePackage.bind(null, pack.id)} className="space-y-3 border-t border-white/10 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-stone-400">নাম</span>
            <input
              name="name"
              defaultValue={pack.name}
              required
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">স্লাগ (পরিবর্তন করা যাবে না)</span>
            <input
              defaultValue={pack.slug}
              disabled
              className="mt-1 w-full rounded-lg border border-white/10 bg-stone-900 px-3 py-2 font-mono text-stone-500"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">দাম (৳)</span>
            <input
              name="price"
              type="number"
              min={0}
              defaultValue={pack.price}
              required
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">পুরনো দাম (৳, ঐচ্ছিক)</span>
            <input
              name="oldPrice"
              type="number"
              min={0}
              defaultValue={pack.oldPrice ?? ""}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ডায়মন্ড সংখ্যা (ঐচ্ছিক)</span>
            <input
              name="diamonds"
              type="number"
              min={0}
              defaultValue={pack.diamonds ?? ""}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ব্যাজ (ঐচ্ছিক)</span>
            <input
              name="badge"
              defaultValue={pack.badge ?? ""}
              placeholder="যেমন: জনপ্রিয়"
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ক্যাটাগরি</span>
            <select
              name="category"
              defaultValue={pack.category}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ক্রম</span>
            <input
              name="sortOrder"
              type="number"
              defaultValue={pack.sortOrder}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-stone-400">বিবরণ</span>
          <textarea
            name="description"
            rows={2}
            defaultValue={pack.description}
            className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input
            type="checkbox"
            name="active"
            defaultChecked={pack.active}
            className="h-4 w-4 accent-orange-500"
          />
          স্টোরে দেখাবে (চালু)
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600"
          >
            সংরক্ষণ করুন
          </button>
          <button
            type="submit"
            formAction={deletePackage.bind(null, pack.id)}
            className="rounded-full border border-red-500/40 bg-red-500/10 px-5 py-2 text-sm font-bold text-red-300 hover:bg-red-500/20"
          >
            মুছুন
          </button>
        </div>
      </form>
    </details>
  );
}

export default async function AdminPackagesPage() {
  const packs = await getAllPackages();

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Packages</h1>
      <p className="mt-1 text-sm text-stone-400">
        প্যাক যোগ, সম্পাদনা ও চালু/বন্ধ করুন — পরিবর্তন স্টোরে সাথে সাথে দেখা
        যাবে।
      </p>

      <details className="mt-6 rounded-2xl border border-orange-500/30 bg-orange-500/5">
        <summary className="cursor-pointer px-4 py-3 font-bold text-orange-300">
          + নতুন প্যাক যোগ করুন
        </summary>
        <form action={createPackage} className="space-y-3 border-t border-white/10 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-stone-400">নাম *</span>
              <input
                name="name"
                required
                placeholder="যেমন: 100 Diamonds"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">স্লাগ * (ছোট হাতের অক্ষর ও -)</span>
              <input
                name="slug"
                required
                placeholder="যেমন: 100-diamonds"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 font-mono text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">দাম (৳) *</span>
              <input
                name="price"
                type="number"
                min={0}
                required
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ক্যাটাগরি</span>
              <select
                name="category"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ডায়মন্ড সংখ্যা (ঐচ্ছিক)</span>
              <input
                name="diamonds"
                type="number"
                min={0}
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ব্যাজ (ঐচ্ছিক)</span>
              <input
                name="badge"
                placeholder="যেমন: জনপ্রিয়"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-stone-400">বিবরণ</span>
            <textarea
              name="description"
              rows={2}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-300">
            <input type="checkbox" name="active" defaultChecked className="h-4 w-4 accent-orange-500" />
            স্টোরে দেখাবে (চালু)
          </label>
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600"
          >
            প্যাক যোগ করুন
          </button>
        </form>
      </details>

      <div className="mt-6 space-y-3">
        {packs.map((p) => (
          <PackageRow key={p.id} pack={p} />
        ))}
      </div>
    </div>
  );
}
