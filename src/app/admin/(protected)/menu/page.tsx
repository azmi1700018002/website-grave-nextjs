import { fetchApi } from "@/lib/api";
import Link from "next/link";
import AdminDeleteMenuButton from "@/components/admin/AdminDeleteMenuButton";
type Menu = { id: string; nama: string; path: string; ikon: string | null; parent_id: string | null; urutan_tampil: number; aktif: boolean };

async function list(): Promise<Menu[]> {
  return fetchApi<Menu[]>(`/api/admin/menu`);
}

export default async function MenuPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/menu`),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Menu Back Office</h1>
        {perms.buat ? (
          <Link href="/admin/menu/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition">Tambah Menu</Link>
        ) : null}
      </div>
      <div className="rounded border border-foreground/10 overflow-hidden">
        <table className="w-full text-sm/6">
          <thead className="bg-foreground/5">
            <tr>
              <th className="text-left p-3">Nama</th>
              <th className="text-left p-3">Path</th>
              <th className="text-left p-3">Ikon</th>
              <th className="text-left p-3">Urutan</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((m) => (
              <tr key={m.id} className="border-t border-foreground/10">
                <td className="p-3">{m.nama}</td>
                <td className="p-3">{m.path}</td>
                <td className="p-3">{m.ikon ?? '-'}</td>
                <td className="p-3">{m.urutan_tampil}</td>
                <td className="p-3 flex gap-2">
                  {perms.ubah ? (
                    <Link href={`/admin/menu/${m.id}`} className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition">Edit</Link>
                  ) : null}
                  {perms.hapus ? (
                    <AdminDeleteMenuButton id={m.id} className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition" />
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
