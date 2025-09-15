"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminMenuForm({ mode, initial }: { mode: "create" | "edit"; initial?: { id: string; nama: string; path: string; ikon: string | null; urutan_tampil: number; aktif: boolean } | null }) {
  const router = useRouter();
  const [nama, setNama] = useState(initial?.nama || "");
  const [path, setPath] = useState(initial?.path || "");
  const [ikon, setIkon] = useState(initial?.ikon || "");
  const [urut, setUrut] = useState<number>(initial?.urutan_tampil ?? 0);
  const [aktif, setAktif] = useState<boolean>(initial?.aktif ?? true);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah menu?" : "Yakin simpan perubahan menu?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    const res = mode === 'create'
      ? await fetch('/api/admin/menu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, path, ikon: ikon || null, urutan_tampil: urut, aktif }) })
      : await fetch(`/api/admin/menu/${initial!.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, path, ikon: ikon || null, urutan_tampil: urut, aktif }) });
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      alertError(data.error || 'Gagal menyimpan menu');
      return;
    }
    alertSuccess('Menu tersimpan');
    router.push('/admin/menu');
    router.refresh();
  }
  const title = mode === 'create' ? 'Tambah Menu' : 'Ubah Menu';
  const cta = mode === 'create' ? 'Tambah Menu' : 'Simpan Perubahan';
  return (
    <form onSubmit={onSubmit} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6 max-w-xl">
      <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
      <div className="relative grid gap-3">
        <div className="font-semibold mb-1">{title}</div>
        <input value={nama} onChange={(e)=>setNama(e.target.value)} placeholder="Nama menu" className="rounded border border-foreground/15 px-3 py-2" required />
        <input value={path} onChange={(e)=>setPath(e.target.value)} placeholder="/admin/xxx" className="rounded border border-foreground/15 px-3 py-2" required />
        <input value={ikon} onChange={(e)=>setIkon(e.target.value)} placeholder="Nama ikon (opsional)" className="rounded border border-foreground/15 px-3 py-2" />
        <input value={urut} onChange={(e)=>setUrut(Number(e.target.value))} type="number" placeholder="Urutan" className="rounded border border-foreground/15 px-3 py-2" />
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={aktif} onChange={(e)=>setAktif(e.target.checked)} /> Aktif
        </label>
        <div className="flex gap-2 pt-1">
          <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">{cta}</button>
          <button type="button" onClick={()=>router.push('/admin/menu')} className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors">Batal</button>
        </div>
      </div>
    </form>
  );
}
