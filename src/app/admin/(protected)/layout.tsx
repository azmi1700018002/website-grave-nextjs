import { fetchApi } from "@/lib/api";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAuth } from "@/lib/auth";
import ThemeToggle from "@/components/ThemeToggle";
import UserMenu from "@/components/admin/UserMenu";

type MenuItem = { id: string; nama: string; path: string; ikon: string | null; parent_id: string | null; urutan_tampil: number; aktif: boolean };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let menuItems: MenuItem[] = [];
  try {
    menuItems = await fetchApi<MenuItem[]>("/api/admin/menu");
  } catch {
    // Jika belum login / unauthorized, paksa ke halaman login
    redirect("/admin/login");
  }
  const auth = await getAuth();
  const userLabel = auth?.email || "Pengguna";
  return (
    <div className="min-h-screen grid md:grid-cols-[250px_1fr]">
      <AdminSidebar items={menuItems} />
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b border-foreground/10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div />
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <UserMenu email={userLabel} />
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
        { /* Footer dihapus di layout admin agar tidak double; gunakan footer global */ }
      </div>
    </div>
  );
}
