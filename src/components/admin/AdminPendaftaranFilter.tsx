"use client";

import { useEffect, useRef } from "react";

export default function AdminPendaftaranFilter({ defaultStatus = "", defaultQ = "", defaultLimit = "20" }: { defaultStatus?: string; defaultQ?: string; defaultLimit?: string }) {
  const formRef = useRef<HTMLFormElement | null>(null);
  useEffect(() => { /* no-op */ }, []);

  function submitNow() {
    const f = formRef.current;
    if (!f) return;
    if (typeof (f as any).requestSubmit === 'function') (f as any).requestSubmit(); else f.submit();
  }

  function onStatusChange() {
    submitNow();
  }

  return (
    <form ref={formRef} method="get" className="flex items-center gap-2 text-sm">
      <input type="hidden" name="page" value="1" />
      <input type="hidden" name="limit" value={defaultLimit} />
      <select name="status" defaultValue={defaultStatus} onChange={onStatusChange} className="rounded-md border border-foreground/20 bg-background px-3 py-2">
        <option value="">Semua status</option>
        <option value="diajukan">Diajukan</option>
        <option value="disetujui">Disetujui</option>
        <option value="ditolak">Ditolak</option>
      </select>
      <input
        type="text"
        name="q"
        placeholder="Cari nama/ahli waris/nomor"
        defaultValue={defaultQ}
        className="rounded-md border border-foreground/20 bg-background px-3 py-2 w-56"
      />
      <button type="submit" className="rounded-md border border-cyan-500/40 text-cyan-700 dark:text-cyan-400 px-3 py-2">Cari</button>
    </form>
  );
}
