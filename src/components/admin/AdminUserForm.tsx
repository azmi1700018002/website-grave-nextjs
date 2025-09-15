"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { alertSuccess, alertError } from "@/lib/confirm";

type Role = { id: string; nama: string };
type User = { id?: string; email: string; nama: string; no_hp?: string; aktif: boolean; roles: string[] };

export default function AdminUserForm({ mode, initial }: { mode: "create" | "edit"; initial?: User | null }) {
  const router = useRouter();
  const [email, setEmail] = useState(initial?.email || "");
  const [nama, setNama] = useState(initial?.nama || "");
  const [nohp, setNohp] = useState(initial?.no_hp || "");
  const [aktif, setAktif] = useState(initial?.aktif ?? true);
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<string[]>(initial?.roles || []);
  const [allRoles, setAllRoles] = useState<Role[]>([]);

  useEffect(() => {
    fetch("/api/admin/roles", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d: { id: string; nama: string }[]) => setAllRoles(d.map((x) => ({ id: x.id, nama: x.nama }))));
  }, []);

  function toggleRole(name: string) {
    setRoles((prev) => (prev.includes(name) ? prev.filter((r) => r !== name) : [...prev, name]));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { confirmAction } = await import("@/lib/confirm");
    const ok = await confirmAction(mode === 'create' ? "Yakin tambah pengguna?" : "Yakin simpan perubahan pengguna?", mode === 'create' ? 'Tambah' : 'Simpan', 'Batal');
    if (!ok) return;
    if (mode === "create") {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, nama, no_hp: nohp, password, aktif, roles }),
      });
      if (!res.ok) { const data = await res.json().catch(()=>({})); alertError(data.error || 'Gagal menambah pengguna'); return; }
      alertSuccess('Pengguna ditambahkan');
    } else if (mode === "edit" && initial?.id) {
      const res = await fetch(`/api/admin/users/${initial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, nama, no_hp: nohp, aktif, password: password || undefined, roles }),
      });
      if (!res.ok) { const data = await res.json().catch(()=>({})); alertError(data.error || 'Gagal menyimpan pengguna'); return; }
      alertSuccess('Pengguna tersimpan');
    }
    router.push("/admin/users");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
      <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
      <div className="relative grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor="email" className="text-sm/6 font-medium text-foreground/80">Email</label>
          <input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="nama" className="text-sm/6 font-medium text-foreground/80">Nama</label>
          <input id="nama" value={nama} onChange={(e)=>setNama(e.target.value)} className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" required />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="nohp" className="text-sm/6 font-medium text-foreground/80">No HP</label>
          <input id="nohp" value={nohp} onChange={(e)=>setNohp(e.target.value)} className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" />
        </div>
        <div className="grid gap-1.5">
          <label className="text-sm/6 font-medium text-foreground/80">Aktif</label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={aktif} onChange={(e)=>setAktif(e.target.checked)} />
            Aktif
          </label>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="password" className="text-sm/6 font-medium text-foreground/80">{mode==='create' ? 'Password' : 'Password (opsional, untuk reset)'}</label>
          <input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="rounded-lg border border-foreground/15 bg-foreground/5 px-3 py-2 text-sm/6 outline-none focus:ring-2 focus:ring-cyan-500/50" {...(mode==='create'?{required:true}:{})} />
        </div>
        <div className="grid gap-2">
          <div className="text-sm/6 font-medium text-foreground/80">Peran</div>
          <div className="flex flex-wrap gap-2">
            {allRoles.map((r) => (
              <label key={r.id} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${roles.includes(r.nama) ? 'border-cyan-500/50 bg-cyan-50 dark:bg-foreground/10' : 'border-foreground/15'}`}>
                <input type="checkbox" checked={roles.includes(r.nama)} onChange={()=>toggleRole(r.nama)} />
                {r.nama}
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 px-4 py-2 text-white shadow hover:from-cyan-500 hover:to-emerald-500 transition-colors">Simpan</button>
          <button type="button" onClick={()=>router.push('/admin/users')} className="inline-flex items-center justify-center rounded-lg border border-foreground/15 px-4 py-2 hover:bg-foreground/5 transition-colors">Batal</button>
        </div>
      </div>
    </form>
  );
}
