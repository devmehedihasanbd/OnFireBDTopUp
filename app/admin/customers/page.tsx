import { getDb } from "@/lib/db";
import { formatDateTime } from "@/lib/orders";

export default async function AdminCustomersPage() {
  const db = getDb();
  let customers: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    createdAt: Date;
    _count: { orders: number };
  }[] = [];
  if (db) {
    try {
      customers = await db.customer.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
      });
    } catch {
      customers = [];
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Customers</h1>
      <p className="mt-1 text-sm text-stone-400">
        মোট {customers.length} জন কাস্টমার (অ্যাকাউন্টধারী + গেস্ট অর্ডার থেকে
        তৈরি)।
      </p>
      {customers.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-white/15 bg-stone-900/40 p-6 text-center text-sm text-stone-400">
          এখনো কোনো কাস্টমার নেই।
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-stone-900 text-stone-400">
                <th className="px-4 py-3">নাম</th>
                <th className="px-4 py-3">ফোন</th>
                <th className="px-4 py-3">অর্ডার</th>
                <th className="px-4 py-3">যোগদান</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-white/5 last:border-0">
                  <td className="px-4 py-3 font-bold text-white">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-stone-300">{c.phone}</td>
                  <td className="px-4 py-3 text-stone-300">{c._count.orders}</td>
                  <td className="px-4 py-3 text-stone-400">{formatDateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
