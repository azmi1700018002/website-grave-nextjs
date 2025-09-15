"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminRoleForm({ mode, initial }: { mode: 'create' | 'edit'; initial?: { id: string; nama: string; deskripsi: string | null; aktif: boolean } | null }) {
  const router = useRouter();
  const [nama, setNama] = useState(initial?.nama || '');
  const [deskripsi, setDeskripsi] = useState(initial?.deskripsi || '');
  const [aktif, setAktif] = useState(initial?.aktif ?? true);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah peran?" : "Yakin simpan perubahan peran?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    const res = mode === 'create'
      ? await fetch('/api/admin/roles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, deskripsi: deskripsi || null, aktif }) })
      : await fetch(`/api/admin/roles/${initial!.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, deskripsi: deskripsi || null, aktif }) });
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      alertError(data.error || 'Gagal menyimpan peran');
      return;
    }
    alertSuccess('Peran tersimpan');
    router.push('/admin/roles');
    router.refresh();
  }
  const title = mode === 'create' ? 'Tambah Peran' : 'Ubah Peran';
  const cta = mode === 'create' ? 'Tambah Peran' : 'Simpan Perubahan';
  return (
    <form onSubmit={onSubmit} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6 max-w-xl">
      <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
      <div className="relative grid gap-3">
        <div className="font-semibold mb-1">{title}</div>
        <input value={nama} onChange={(e)=>setNama(e.target.value)} placeholder="Nama peran" className="rounded border border-foreground/15 px-3 py-2" required />
        <input value={deskripsi} onChange={(e)=>setDeskripsi(e.target.value)} placeholder="Deskripsi (opsional)" className="rounded border border-foreground/15 px-3 py-2" />
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={aktif} onChange={(e)=>setAktif(e.target.checked)} /> Aktif
        </label>
        <div className="flex gap-2 pt-1">
          <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">{cta}</button>
          <button type="button" onClick={()=>router.push('/admin/roles')} className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors">Batal</button>
        </div>
      </div>
    </form>
  );
}
