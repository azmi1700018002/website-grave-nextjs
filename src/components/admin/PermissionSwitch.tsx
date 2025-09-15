"use client";
import { useState } from "react";

export default function PermissionSwitch({ peranId, menuId, field, initial }: { peranId: string; menuId: string; field: 'boleh_lihat'|'boleh_buat'|'boleh_ubah'|'boleh_hapus'; initial: boolean }) {
  const [val, setVal] = useState<boolean>(initial);
  const [loading, setLoading] = useState(false);
  async function toggle() {
    setLoading(true);
    const next = !val;
    const res = await fetch('/api/admin/permissions', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ peran_id: peranId, menu_id: menuId, field, value: next }) });
    setLoading(false);
    if (res.ok) setVal(next);
  }
  return (
    <button type="button" onClick={toggle} disabled={loading} className={`inline-flex h-6 w-10 items-center rounded-full border ${val ? 'bg-emerald-500/80 border-emerald-500/60' : 'bg-foreground/10 border-foreground/20'} transition-colors`} aria-pressed={val}>
      <span className={`h-5 w-5 rounded-full bg-background shadow transform transition-transform ${val ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
  );
}

