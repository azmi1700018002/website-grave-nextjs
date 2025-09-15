import { fetchApi } from "@/lib/api";
import Link from "next/link";
import AdminDeleteKegiatanButton from "@/components/admin/AdminDeleteKegiatanButton";
// form moved to /admin/kegiatan/new and /[id]
type Kegiatan = { id: string; judul: string; isi: string; url_gambar_sampul: string | null };

async function list(): Promise<Kegiatan[]> {
  return fetchApi<Kegiatan[]>(`/api/admin/kegiatan`);
}

export default async function KegiatanPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/kegiatan`),
  ]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kegiatan Makam</h1>
        {perms.buat ? (
          <Link href="/admin/kegiatan/new" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition">Tambah Kegiatan</Link>
        ) : null}
      </div>
      <ul className="grid md:grid-cols-2 gap-4">
        {data.map((p) => (
          <li key={p.id} className="relative overflow-hidden rounded-2xl border border-foreground/10">
            {p.url_gambar_sampul ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.url_gambar_sampul} alt="Sampul" className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 w-full bg-foreground/5" />
            )}
            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-lg leading-snug">{p.judul}</h3>
                <p className="mt-1 line-clamp-2 text-sm/6 text-foreground/70">{p.isi}</p>
              </div>
              <div className="flex gap-2 text-sm">
                {perms.ubah ? (
                  <Link href={`/admin/kegiatan/${p.id}`} className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition">Edit</Link>
                ) : null}
                {perms.hapus ? (
                  <AdminDeleteKegiatanButton id={p.id} className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition" />
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
