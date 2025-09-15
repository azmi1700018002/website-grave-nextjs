"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function AdminKontakForm({ mode, initial }: { mode: "create" | "edit"; initial?: { id: string; nama: string; no_hp: string; email: string | null; keterangan: string | null } | null }) {
  const router = useRouter();
  const [nama, setNama] = useState(initial?.nama || "");
  const [nohp, setNohp] = useState(initial?.no_hp || "");
  const [email, setEmail] = useState(initial?.email || "");
  const [ket, setKet] = useState(initial?.keterangan || "");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah kontak?" : "Yakin simpan perubahan kontak?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    const res = mode === 'create'
      ? await fetch('/api/admin/kontak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, no_hp: nohp, email: email || null, keterangan: ket || null }) })
      : await fetch(`/api/admin/kontak/${initial!.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama, no_hp: nohp, email: email || null, keterangan: ket || null }) });
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      alertError(data.error || 'Gagal menyimpan kontak');
      return;
    }
    alertSuccess('Kontak tersimpan');
    router.push('/admin/kontak');
    router.refresh();
  }
  const title = mode === 'create' ? 'Tambah Kontak' : 'Ubah Kontak';
  const cta = mode === 'create' ? 'Tambah Kontak' : 'Simpan Perubahan';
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
              <label htmlFor="nama" className="text-sm/6 font-medium text-foreground/80">Nama</label>
              <input id="nama" value={nama} onChange={(e)=>setNama(e.target.value)} placeholder="Nama" className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="nohp" className="text-sm/6 font-medium text-foreground/80">No HP</label>
              <input id="nohp" value={nohp} onChange={(e)=>setNohp(e.target.value)} placeholder="08xx..." className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="email" className="text-sm/6 font-medium text-foreground/80">Email (opsional)</label>
              <input id="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="nama@email.com" className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="ket" className="text-sm/6 font-medium text-foreground/80">Keterangan (opsional)</label>
              <input id="ket" value={ket} onChange={(e)=>setKet(e.target.value)} placeholder="Pengelola / Admin" className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" />
            </div>
            <div className="flex gap-2 pt-2">
              <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">{cta}</button>
              <button type="button" onClick={()=>router.push('/admin/kontak')} className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors">Batal</button>
            </div>
          </div>
        </div>
      </form>
      <div className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
        <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
        <div className="relative">
          <div className="mb-3 text-sm/6 text-foreground/60">Pratinjau</div>
          <div className="rounded-xl border border-foreground/10 p-4 bg-background/60">
            <div className="font-semibold">{nama || 'Nama kontak'}</div>
            <div className="text-sm/6 text-foreground/70">{ket || 'Keterangan'}</div>
            <div className="mt-2 text-sm/6">HP: {nohp || '08xx...'}</div>
            {email ? <div className="text-sm/6">Email: {email}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
