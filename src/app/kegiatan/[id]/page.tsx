import { apiUrl } from "@/lib/api";
import Link from "next/link";

async function getDetail(id: string) {
  const res = await fetch(apiUrl(`/api/kegiatan/${id}`), { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json() as Promise<{ id: string; judul: string; isi: string; url_gambar_sampul: string | null }>;
}

export default async function KegiatanDetail({ params }: { params: { id: string } }) {
  const data = await getDetail(params.id);
  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="text-sm text-foreground/60 mb-4"><Link href="/" className="hover:underline">← Kembali</Link></div>
        <div className="rounded-xl border border-foreground/10 p-6">Kegiatan tidak ditemukan.</div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="text-sm text-foreground/60 mb-4"><Link href="/" className="hover:underline">← Kembali</Link></div>
      <div className="relative overflow-hidden rounded-2xl border border-foreground/10">
        {data.url_gambar_sampul ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.url_gambar_sampul} alt="Sampul" className="h-56 w-full object-cover" />
        ) : (
          <div className="h-56 w-full bg-foreground/5" />
        )}
        <div className="p-5 sm:p-6 relative">
          <h1 className="font-bold text-2xl mb-3">{data.judul}</h1>
          <div className="whitespace-pre-wrap text-sm/6 text-foreground/80">{data.isi}</div>
        </div>
      </div>
    </div>
  );
}

