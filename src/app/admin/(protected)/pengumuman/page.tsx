import { fetchApi, apiUrl } from "@/lib/api";
import Link from "next/link";
import AdminDeleteAnnouncementButton from "@/components/admin/AdminDeleteAnnouncementButton";
type Pengumuman = { id: string; judul: string; isi: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null };

async function list(): Promise<Pengumuman[]> {
  return fetchApi<Pengumuman[]>(`/api/admin/pengumuman`);
}

export default async function PengumumanPage() {
  const [data, perms] = await Promise.all([
    list(),
    fetchApi<{ lihat: boolean; buat: boolean; ubah: boolean; hapus: boolean }>(`/api/admin/permissions/check?path=/admin/pengumuman`),
  ]);
  // Build base for sharing - use server headers via apiUrl helper
  // apiUrl('/') returns absolute base
  const base = apiUrl("").replace(/\/$/, "");
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pengumuman</h1>
        {perms.buat ? (
          <Link
            href="/admin/pengumuman/new"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="currentColor" d="M11 11V6h2v5h5v2h-5v5h-2v-5H6v-2z" />
            </svg>
            Tambah Pengumuman
          </Link>
        ) : null}
      </div>
      <ul className="grid md:grid-cols-2 gap-4">
        {data.map((p) => (
          <li key={p.id} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5">
            <div className="pointer-events-none absolute -inset-1 opacity-10 blur-xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
            <div className="relative space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-300" />
                  <div>
                    <h3 className="font-semibold text-lg leading-snug">{p.judul}</h3>
                    <span className="inline-flex items-center gap-2 text-[11px] text-foreground/60">
                      {p.dipublikasikan_pada ? new Date(p.dipublikasikan_pada).toLocaleString() : ''}
                      {p.kedaluwarsa_pada ? ` · s.d. ${new Date(p.kedaluwarsa_pada).toLocaleString()}` : ''}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-foreground/15 px-2 py-0.5 text-[11px] text-foreground/60">Pengumuman</span>
                  </div>
                </div>
                <div className="flex gap-2 text-sm">
                  {perms.ubah ? (
                    <Link
                      href={`/admin/pengumuman/${p.id}`}
                      className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 px-3 py-1.5 text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-foreground/10 transition"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                        <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
                      </svg>
                      Edit
                    </Link>
                  ) : null}
                  {(() => {
                    const shareUrl = `${base}/pengumuman/${p.id}`;
                    const waText = encodeURIComponent(`${p.judul}\n${shareUrl}`);
                    const waHref = `https://wa.me/?text=${waText}`;
                    return (
                      <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-white hover:from-emerald-600 hover:to-teal-600">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.47 3.44 1.3 4.88L2 22l5.24-1.37c1.4.77 3.02 1.21 4.8 1.21 5.52 0 10-4.48 10-10s-4.48-10-10-10zm0 2c4.43 0 8 3.57 8 8s-3.57 8-8 8c-1.5 0-2.9-.42-4.1-1.14l-.3-.18-3.08.8.82-3.01-.2-.31C4.44 15.66 4 14.12 4 12c0-4.43 3.57-8 8.04-8zM8.7 7.76c-.18 0-.47..07-.72.35-.24.28-.95.93-.95 2.26s.97 2.62 1.1 2.8c.13.19 1.88 3 4.56 4.09 2.24.89 2.7.72 3.19.67.49-.05 1.57-.64 1.79-1.26.22-.61.22-1.14.16-1.25-.06-.1-.24-.16-.5-.29s-1.57-.77-1.81-.85c-.24-.09-.42-.14-.6.14-.19.28-.69.85-.85 1.02-.16.18-.31.2-.57.07-.26-.13-1.07-.39-2.04-1.23-.75-.64-1.25-1.43-1.4-1.67-.15-.25-.02-.38.11-.51.11-.11.26-.29.37-.44.12-.15.16-.25.24-.41.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.77-1.83-.2-.49-.41-.44-.59-.45z"/></svg>
                        Share WA
                      </a>
                    );
                  })()}
                  {perms.hapus ? (
                    <AdminDeleteAnnouncementButton
                      id={p.id}
                      className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-foreground/10 transition"
                    />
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
