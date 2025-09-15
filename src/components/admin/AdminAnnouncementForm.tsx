"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminAnnouncementForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: { id: string; judul: string; isi: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null } | null;
}) {
  const router = useRouter();
  const [judul, setJudul] = useState(initial?.judul || "");
  const [isi, setIsi] = useState(initial?.isi || "");
  const [publishAt, setPublishAt] = useState<string>(initial?.dipublikasikan_pada ? initial!.dipublikasikan_pada.slice(0,16) : "");
  const [expiresAt, setExpiresAt] = useState<string>(initial?.kedaluwarsa_pada ? initial!.kedaluwarsa_pada.slice(0,16) : "");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction("Yakin simpan pengumuman?", "Simpan", "Batal");
    if (!ok) return;
    let res: Response;
    if (mode === "create") {
      res = await fetch("/api/admin/pengumuman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, isi, dipublikasikan_pada: publishAt || null, kedaluwarsa_pada: expiresAt || null }),
      });
    } else if (mode === "edit" && initial) {
      res = await fetch(`/api/admin/pengumuman/${initial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, isi, dipublikasikan_pada: publishAt || null, kedaluwarsa_pada: expiresAt || null }),
      });
    } else {
      return;
    }
    if (!res.ok) { const data = await res.json().catch(()=>({})); await alertError(data.error || 'Gagal menyimpan pengumuman'); return; }
    await alertSuccess('Pengumuman tersimpan');
    router.push("/admin/pengumuman");
    router.refresh();
  }
  const title = mode === "create" ? "Buat Pengumuman" : "Ubah Pengumuman";
  const cta = mode === "create" ? "Tambah Pengumuman" : "Simpan Perubahan";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
        <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
        <div className="relative">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-gradient-to-tr from-cyan-400 to-emerald-300" />
            <div className="font-semibold">{title}</div>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <label className="text-sm/6 font-medium text-foreground/80" htmlFor="judul">Judul</label>
              <input
                id="judul"
                name="judul"
                placeholder="Masukkan judul yang jelas dan ringkas"
                className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
              />
              <p className="text-xs text-foreground/60">Contoh: Pemeliharaan Area Blok A Minggu Ini</p>
            </div>

            <div className="grid gap-1.5">
              <label className="text-sm/6 font-medium text-foreground/80" htmlFor="publish">Dipublikasikan pada</label>
              <input
                id="publish"
                type="datetime-local"
                value={publishAt}
                onChange={(e)=>setPublishAt(e.target.value)}
                className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm/6 font-medium text-foreground/80" htmlFor="expires">Kedaluwarsa pada (opsional)</label>
              <input
                id="expires"
                type="datetime-local"
                value={expiresAt}
                onChange={(e)=>setExpiresAt(e.target.value)}
                className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              <p className="text-xs text-foreground/60">Biarkan kosong jika tidak kedaluwarsa.</p>
            </div>

            <div className="grid gap-1.5">
              <label className="text-sm/6 font-medium text-foreground/80" htmlFor="isi">Isi</label>
              <textarea
                id="isi"
                name="isi"
                placeholder="Tulis detail pengumuman di sini..."
                className="min-h-[160px] rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50"
                rows={8}
                required
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
              />
              <p className="text-xs text-foreground/60">Gunakan bahasa yang sopan dan informatif.</p>
            </div>

            <div className="flex gap-2 pt-2">
              <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">
                {cta}
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors"
                onClick={() => router.push("/admin/pengumuman")}
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      </form>

      <div className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
        <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
        <div className="relative">
          <div className="mb-3 text-sm/6 text-foreground/60">Pratinjau</div>
          <div className="rounded-xl border border-foreground/10 p-4 bg-background/60">
            <h3 className="font-semibold text-lg">{judul || "Judul pengumuman"}</h3>
            <p className="mt-1 text-xs text-foreground/60">
              {publishAt ? new Date(publishAt).toLocaleString() : ""}
              {expiresAt ? ` · s.d. ${new Date(expiresAt).toLocaleString()}` : ""}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm/6 text-foreground/70">
              {isi || "Isi pengumuman akan tampil di sini saat Anda mengetik."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
