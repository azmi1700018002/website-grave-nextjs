"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminKegiatanForm({ mode, initial }: { mode: "create" | "edit"; initial?: { id: string; judul: string; isi: string; url_gambar_sampul: string | null } | null }) {
  const router = useRouter();
  const [judul, setJudul] = useState(initial?.judul || "");
  const [isi, setIsi] = useState(initial?.isi || "");
  const [url, setUrl] = useState(initial?.url_gambar_sampul || "");
  const [uploading, setUploading] = useState(false);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!/^image\//i.test(f.type)) { alertError('File harus berupa gambar'); return; }
    const reader = new FileReader();
    setUploading(true);
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setUrl(dataUrl);
      setUploading(false);
    };
    reader.onerror = () => { alertError('Gagal membaca file'); setUploading(false); };
    reader.readAsDataURL(f);
  }
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah kegiatan?" : "Yakin simpan perubahan kegiatan?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    const res = mode === "create"
      ? await fetch("/api/admin/kegiatan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ judul, isi, url_gambar_sampul: url || null }) })
      : await fetch(`/api/admin/kegiatan/${initial!.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ judul, isi, url_gambar_sampul: url || null }) });
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      alertError(data.error || 'Gagal menyimpan kegiatan');
      return;
    }
    alertSuccess('Kegiatan tersimpan');
    router.push("/admin/kegiatan");
    router.refresh();
  }
  const title = mode === "create" ? "Buat Kegiatan" : "Ubah Kegiatan";
  const cta = mode === "create" ? "Tambah Kegiatan" : "Simpan Perubahan";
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
              <label htmlFor="judul" className="text-sm/6 font-medium text-foreground/80">Judul</label>
              <input id="judul" value={judul} onChange={(e)=>setJudul(e.target.value)} placeholder="Judul kegiatan" className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="isi" className="text-sm/6 font-medium text-foreground/80">Deskripsi</label>
              <textarea id="isi" value={isi} onChange={(e)=>setIsi(e.target.value)} placeholder="Deskripsi kegiatan" className="min-h-[160px] rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm/6 font-medium text-foreground/80">Foto Sampul</label>
              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm hover:bg-foreground/10">
                  <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3a2 2 0 00-2 2v7a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2V5a2 2 0 00-2-2H4z"/></svg>
                  <span>Pilih Gambar</span>
                  <input type="file" accept="image/*" onChange={onPickFile} className="hidden" />
                </label>
                {url ? (
                  <button type="button" className="rounded border border-foreground/15 px-2 py-1 text-xs hover:bg-foreground/5" onClick={()=>setUrl("")}>Hapus</button>
                ) : null}
                {uploading ? <span className="text-xs text-foreground/60">Mengunggah...</span> : null}
              </div>
              <p className="text-xs text-foreground/60">Gambar akan disimpan sebagai Base64 di database. Disarankan ukuran file &lt; 500KB.</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">{cta}</button>
              <button type="button" className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors" onClick={()=>router.push("/admin/kegiatan")}>Batal</button>
            </div>
          </div>
        </div>
      </form>
      <div className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
        <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
        <div className="relative">
          <div className="mb-3 text-sm/6 text-foreground/60">Pratinjau</div>
          <div className="rounded-xl border border-foreground/10 overflow-hidden">
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="Sampul" className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 w-full bg-foreground/5" />
            )}
            <div className="p-4">
              <h3 className="font-semibold text-lg">{judul || "Judul kegiatan"}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm/6 text-foreground/70">{isi || "Deskripsi kegiatan akan tampil di sini."}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
