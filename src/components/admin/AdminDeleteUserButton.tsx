"use client";
import { useRouter } from "next/navigation";

export default function AdminDeleteUserButton({ id, className }: { id: string; className?: string }) {
  const router = useRouter();
  async function onDelete() {
    if (!confirm("Hapus pengguna ini?")) return;
    await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    router.refresh();
  }
  return (
    <button onClick={onDelete} className={className || "text-rose-600 hover:underline"}>Hapus</button>
  );
}

