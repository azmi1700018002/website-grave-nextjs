"use client";
import { useRouter } from "next/navigation";
import { confirmDelete, alertSuccess, alertError } from "@/lib/confirm";

export default function AdminDeleteKegiatanButton({ id, className }: { id: string; className?: string }) {
  const router = useRouter();
  async function onDelete() {
    const ok = await confirmDelete("Hapus kegiatan ini?");
    if (!ok) return;
    const res = await fetch(`/api/admin/kegiatan/${id}`, { method: "DELETE" });
    if (res.ok) { alertSuccess('Kegiatan dihapus'); router.refresh(); } else { const d=await res.json().catch(()=>({})); alertError(d.error||'Gagal menghapus'); }
  }
  return (
    <button onClick={onDelete} className={className || "text-rose-600 hover:underline"}>Hapus</button>
  );
}
