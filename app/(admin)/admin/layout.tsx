import { requireAdmin } from "@/lib/admin-auth";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  async function logout() {
    "use server";
    const { cookies } = await import("next/headers");
    const jar = await cookies();
    jar.delete("onfire_admin");
    const { redirect } = await import("next/navigation");
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f8fb] text-slate-900 md:flex-row">
      <AdminSidebar logoutAction={logout} />
      <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}
