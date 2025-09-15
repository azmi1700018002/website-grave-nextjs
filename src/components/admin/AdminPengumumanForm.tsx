"use client";
import { useRouter } from "next/navigation";

export default function AdminPengumumanForm() {
  const router = useRouter();
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await fetch("/api/admin/pengumuman", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: fd.get("judul"), isi: fd.get("isi") }),
    });
    e.currentTarget.reset();
    router.refresh();
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 max-w-xl">
      <input name="judul" placeholder="Judul" className="rounded border border-foreground/15 px-3 py-2" required />
      <textarea name="isi" placeholder="Isi" className="rounded border border-foreground/15 px-3 py-2" rows={4} required />
      <button className="self-start rounded bg-cyan-600 text-white px-4 py-2">Tambah</button>
    </form>
  );
}

