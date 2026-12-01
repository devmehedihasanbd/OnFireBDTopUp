import { getDb } from "@/lib/db";
import { formatDateTime } from "@/lib/orders";
import ResetCustomerPassword from "@/components/ResetCustomerPassword";

export default async function AdminCustomersPage() {
  const db = getDb();
  let customers: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    passwordHash: string | null;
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
          passwordHash: true,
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
      <h1 className="text-2xl font-black text-slate-900">Customers</h1>
      <p className="mt-1 text-sm text-slate-500">
        মোট {customers.length} জন কাস্টমার (অ্যাকাউন্টধারী + গেস্ট অর্ডার থেকে
        তৈরি)।
      </p>
      {customers.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          এখনো কোনো কাস্টমার নেই।
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-slate-500">
                <th className="px-4 py-3">নাম</th>
                <th className="px-4 py-3">ফোন</th>
                <th className="px-4 py-3">অ্যাকাউন্ট</th>
                <th className="px-4 py-3">অর্ডার</th>
                <th className="px-4 py-3">যোগদান</th>
                <th className="px-4 py-3">পাসওয়ার্ড</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-slate-200 align-top last:border-0">
                  <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{c.phone}</td>
                  <td className="px-4 py-3">
                    {c.passwordHash ? (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700">
                        অ্যাকাউন্ট আছে
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                        গেস্ট
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c._count.orders}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDateTime(c.createdAt)}</td>
                  <td className="px-4 py-3">
                    {c.passwordHash ? (
                      <ResetCustomerPassword customerId={c.id} name={c.name} />
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
