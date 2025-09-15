// Fetch via API; actions via API as well
import { fetchApi } from "@/lib/api";

import AdminPendaftaranActions from "@/components/admin/AdminPendaftaranActions";
import AdminPendaftaranFilter from "@/components/admin/AdminPendaftaranFilter";
import AdminPerPageSelect from "@/components/admin/AdminPerPageSelect";

export default async function PendaftaranPage({ searchParams }: { searchParams?: Promise<{ status?: string; q?: string; page?: string; limit?: string }> }) {
  type Pendaftaran = { id: string; nama_meninggal: string; tanggal_meninggal: string; ahli_waris_nama: string; ahli_waris_hp: string; nomor_makam: string | null; diajukan_pada?: string; disetujui_pada?: string | null; ditolak_pada?: string | null; catatan?: string | null; status: string };
  const sp = (await searchParams) || {};
  const status = (sp.status || '').toLowerCase();
  const keyword = (sp.q || '').toString();
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const limitRaw = parseInt(sp.limit || '20', 10);
  const limit = Math.max(1, Math.min(100, Number.isFinite(limitRaw) ? limitRaw : 20));
  const usp = new URLSearchParams();
  if (status && ["diajukan","ditinjau","disetujui","ditolak","dibatalkan"].includes(status)) usp.set('status', status);
  if (keyword.trim().length > 0) usp.set('q', keyword.trim());
  usp.set('page', String(page));
  usp.set('limit', String(limit));
  const q = `?${usp.toString()}`;
  const [{ items, total }, perms] = await Promise.all([
    fetchApi<{ items: Pendaftaran[]; total: number; page: number; limit: number }>(`/api/admin/pendaftaran${q}`),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/pendaftaran`),
  ]);
  const data = items;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  function pageLink(p: number) {
    const u = new URLSearchParams();
    if (status && ["diajukan","ditinjau","disetujui","ditolak","dibatalkan"].includes(status)) u.set('status', status);
    if (keyword.trim().length > 0) u.set('q', keyword.trim());
    u.set('page', String(p));
    u.set('limit', String(limit));
    return `?${u.toString()}`;
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pendaftaran Makam</h1>
        <AdminPendaftaranFilter defaultStatus={status} defaultQ={keyword} defaultLimit={String(limit)} />
      </div>
      <div className="rounded-lg border border-foreground/10 overflow-hidden">
        <table className="w-full text-sm/6">
          <thead className="bg-foreground/5 sticky top-0 z-0">
            <tr>
              <th className="text-left p-3">Nama Meninggal</th>
              <th className="text-left p-3">Tanggal Meninggal</th>
              <th className="text-left p-3">Nama Ahli Waris</th>
              <th className="text-left p-3">No HP Ahli Waris</th>
              <th className="text-left p-3">Nomor Makam</th>
              <th className="text-left p-3">Tanggal Pengajuan</th>
              <th className="text-left p-3">Tanggal Setuju</th>
              <th className="text-left p-3">Tanggal Tolak</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((i, idx) => (
              <tr key={i.id} className={`border-t border-foreground/10 ${idx % 2 === 1 ? 'bg-foreground/5/40' : ''}`}>
                <td className="p-3 font-medium">{i.nama_meninggal}</td>
                <td className="p-3 whitespace-nowrap">{i.tanggal_meninggal}</td>
                <td className="p-3">{i.ahli_waris_nama}</td>
                <td className="p-3">{i.ahli_waris_hp}</td>
                <td className="p-3">{i.nomor_makam ?? '-'}</td>
                <td className="p-3 whitespace-nowrap">{i.diajukan_pada ?? '-'}</td>
                <td className="p-3 whitespace-nowrap">{i.disetujui_pada ?? '-'}</td>
                <td className="p-3 whitespace-nowrap">{i.ditolak_pada ?? '-'}</td>
                <td className="p-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    i.status === 'disetujui' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    : i.status === 'ditolak' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                  }`}>{i.status}</span>
                </td>
                <td className="p-3">
                  <AdminPendaftaranActions id={i.id} status={i.status} canEdit={perms.ubah} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-sm">
        <div className="text-foreground/60">Total {total} hasil • Halaman {page} dari {totalPages}</div>
        <div className="flex items-center gap-3">
          <AdminPerPageSelect status={status} q={keyword} limit={limit} />
          <a aria-disabled={page<=1} className={`rounded-md border px-3 py-1.5 ${page<=1? 'pointer-events-none opacity-50' : 'hover:bg-foreground/5'}`} href={page>1 ? pageLink(page-1) : '#'}>
            Sebelumnya
          </a>
          {(() => {
            const items: (number | '...')[] = [];
            if (totalPages <= 7) {
              for (let p = 1; p <= totalPages; p++) items.push(p);
            } else {
              items.push(1);
              if (page > 3) items.push('...');
              const start = Math.max(2, page - 1);
              const end = Math.min(totalPages - 1, page + 1);
              for (let p = start; p <= end; p++) items.push(p);
              if (page < totalPages - 2) items.push('...');
              items.push(totalPages);
            }
            return items.map((it, idx) => (
              typeof it === 'number' ? (
                <a
                  key={`p-${it}-${idx}`}
                  href={pageLink(it)}
                  aria-current={it === page ? 'page' : undefined}
                  className={`rounded-md border px-3 py-1.5 ${it===page ? 'bg-foreground/10 font-semibold' : 'hover:bg-foreground/5'}`}
                >
                  {it}
                </a>
              ) : (
                <span key={`dots-${idx}`} className="px-2 text-foreground/50">…</span>
              )
            ));
          })()}
          <a aria-disabled={page>=totalPages} className={`rounded-md border px-3 py-1.5 ${page>=totalPages? 'pointer-events-none opacity-50' : 'hover:bg-foreground/5'}`} href={page<totalPages ? pageLink(page+1) : '#'}>
            Berikutnya
          </a>
        </div>
      </div>
    </div>
  );
}
