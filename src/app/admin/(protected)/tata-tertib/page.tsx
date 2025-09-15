import { fetchApi } from "@/lib/api";
import Link from "next/link";
import AdminDeleteTertibButton from "@/components/admin/AdminDeleteTertibButton";
// form moved to /admin/tata-tertib/new and /[id]
type Tertib = { id: string; judul: string; isi: string };

async function list(): Promise<Tertib[]> {
  return fetchApi<Tertib[]>(`/api/admin/tata-tertib`);
}

export default async function TataTertibPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/tata-tertib`),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tata Tertib</h1>
        {perms.buat ? (
          <Link href="/admin/tata-tertib/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition">Tambah Tata Tertib</Link>
        ) : null}
      </div>
      <ul className="grid md:grid-cols-2 gap-4">
        {data.map((p) => (
          <li key={p.id} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5">
            <div className="pointer-events-none absolute -inset-1 opacity-10 blur-xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
            <div className="relative space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-300" />
                  <div>
                    <h3 className="font-semibold text-lg leading-snug">{p.judul}</h3>
                    <span className="inline-flex items-center rounded-full border border-foreground/15 px-2 py-0.5 text-[11px] text-foreground/60">Tata tertib</span>
                  </div>
                </div>
                <div className="flex gap-2 text-sm">
                  {perms.ubah ? (
                    <Link href={`/admin/tata-tertib/${p.id}`} className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition">Edit</Link>
                  ) : null}
                  {perms.hapus ? (
                    <AdminDeleteTertibButton id={p.id} className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition" />
                  ) : null}
                </div>
              </div>
              <p className="line-clamp-3 text-sm/6 text-foreground/70">{p.isi}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
