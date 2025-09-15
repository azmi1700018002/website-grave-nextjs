"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminTataTertibForm({ mode, initial }: { mode: "create" | "edit"; initial?: { id: string; judul: string; isi: string } | null }) {
  const router = useRouter();
  const [judul, setJudul] = useState(initial?.judul || "");
  const [isi, setIsi] = useState(initial?.isi || "");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah tata tertib?" : "Yakin simpan perubahan tata tertib?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    const res = mode === 'create'
      ? await fetch('/api/admin/tata-tertib', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ judul, isi }) })
      : await fetch(`/api/admin/tata-tertib/${initial!.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ judul, isi }) });
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      alertError(data.error || 'Gagal menyimpan tata tertib');
      return;
    }
    alertSuccess('Tata tertib tersimpan');
    router.push('/admin/tata-tertib');
    router.refresh();
  }
  const title = mode === 'create' ? 'Buat Tata Tertib' : 'Ubah Tata Tertib';
  const cta = mode === 'create' ? 'Tambah Tata Tertib' : 'Simpan Perubahan';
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
              <input id="judul" value={judul} onChange={(e)=>setJudul(e.target.value)} placeholder="Judul" className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="isi" className="text-sm/6 font-medium text-foreground/80">Isi</label>
              <textarea id="isi" value={isi} onChange={(e)=>setIsi(e.target.value)} placeholder="Isi tata tertib" className="min-h-[160px] rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" rows={8} required />
            </div>
            <div className="flex gap-2 pt-2">
              <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">{cta}</button>
              <button type="button" onClick={()=>router.push('/admin/tata-tertib')} className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors">Batal</button>
            </div>
          </div>
        </div>
      </form>
      <div className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
        <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
        <div className="relative">
          <div className="mb-3 text-sm/6 text-foreground/60">Pratinjau</div>
          <div className="rounded-xl border border-foreground/10 p-4 bg-background/60">
            <h3 className="font-semibold text-lg">{judul || 'Judul tata tertib'}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm/6 text-foreground/70">{isi || 'Isi tata tertib akan tampil di sini.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
