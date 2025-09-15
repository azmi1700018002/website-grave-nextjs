"use client";
import { useState } from "react";
import { alertSuccess, alertError } from "@/lib/confirm";

export default function ChangePasswordPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < 8) { alertError("Password baru minimal 8 karakter"); return; }
    setLoading(true);
    const res = await fetch("/api/admin/account/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_password: current, new_password: next }),
    });
    setLoading(false);
    if (res.ok) {
      setCurrent(""); setNext("");
      alertSuccess("Password berhasil diubah");
    } else {
      const d = await res.json().catch(() => ({} as any));
      alertError(d.error || "Gagal mengubah password");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ubah Kata Sandi</h1>
      <form onSubmit={onSubmit} className="max-w-md space-y-4">
        <div>
          <label className="block text-sm text-foreground/70 mb-1">Kata sandi saat ini</label>
          <input type="password" className="w-full rounded-md border border-foreground/15 bg-background px-3 py-2" value={current} onChange={(e) => setCurrent(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm text-foreground/70 mb-1">Kata sandi baru</label>
          <input type="password" className="w-full rounded-md border border-foreground/15 bg-background px-3 py-2" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
          <p className="mt-1 text-xs text-foreground/50">Minimal 8 karakter.</p>
        </div>
        <div>
          <button type="submit" disabled={loading} className="rounded-md bg-cyan-600 px-4 py-2 text-white disabled:opacity-60">{loading ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
        </div>
      </form>
    </div>
  );
}

