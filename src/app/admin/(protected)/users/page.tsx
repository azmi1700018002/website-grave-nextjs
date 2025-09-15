import { fetchApi } from "@/lib/api";
import Link from "next/link";
import AdminDeleteUserButton from "@/components/admin/AdminDeleteUserButton";

type UserRow = { id: string; email: string; nama: string; no_hp: string | null; aktif: boolean; roles: string[] };

async function list(): Promise<UserRow[]> {
  return fetchApi<UserRow[]>(`/api/admin/users`);
}

export default async function UsersPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/users`),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pengguna</h1>
        {perms.buat ? (
          <Link href="/admin/users/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition">Tambah Pengguna</Link>
        ) : null}
      </div>
      <div className="rounded-lg border border-foreground/10 overflow-hidden">
        <table className="w-full text-sm/6">
          <thead className="bg-foreground/5">
            <tr>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Nama</th>
              <th className="text-left p-3">HP</th>
              <th className="text-left p-3">Peran</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((u) => (
              <tr key={u.id} className="border-t border-foreground/10">
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.nama}</td>
                <td className="p-3">{u.no_hp ?? '-'}</td>
                <td className="p-3">{u.roles.length ? u.roles.join(', ') : '-'}</td>
                <td className="p-3">{u.aktif ? 'Aktif' : 'Nonaktif'}</td>
                <td className="p-3 flex gap-2">
                  {perms.ubah ? (
                    <Link href={`/admin/users/${u.id}`} className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition">Edit</Link>
                  ) : null}
                  {perms.hapus ? (
                    <AdminDeleteUserButton id={u.id} className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition" />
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
