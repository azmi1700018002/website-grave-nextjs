import { fetchApi } from "@/lib/api";
import Link from "next/link";
import AdminDeleteKontakButton from "@/components/admin/AdminDeleteKontakButton";
// form moved to /admin/kontak/new and /[id]
type Kontak = { id: string; nama: string; no_hp: string; email: string | null; keterangan: string | null };

async function list(): Promise<Kontak[]> {
  return fetchApi<Kontak[]>(`/api/admin/kontak`);
}

export default async function KontakPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/kontak`),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kontak</h1>
        {perms.buat ? (
          <Link href="/admin/kontak/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition">Tambah Kontak</Link>
        ) : null}
      </div>
      <ul className="grid md:grid-cols-2 gap-4">
        {data.map((p) => (
          <li key={p.id} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5">
            <div className="pointer-events-none absolute -inset-1 opacity-10 blur-xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
            <div className="relative space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{p.nama}</div>
                  <div className="text-sm/6 text-foreground/70">{p.keterangan}</div>
                </div>
                <div className="flex gap-2 text-sm">
                  {perms.ubah ? (
                    <Link href={`/admin/kontak/${p.id}`} className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition">Edit</Link>
                  ) : null}
                  {perms.hapus ? (
                    <AdminDeleteKontakButton id={p.id} className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition" />
                  ) : null}
                </div>
              </div>
              <div className="text-sm/6">HP: {p.no_hp}</div>
              {p.email ? <div className="text-sm/6">Email: {p.email}</div> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
