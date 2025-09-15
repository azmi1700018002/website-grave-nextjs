import { apiUrl } from "@/lib/api";
import { headers } from "next/headers";
import Link from "next/link";

type Detail = { id: string; judul: string; isi: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null };

async function getDetail(id: string) {
  const res = await fetch(apiUrl(`/api/pengumuman/${id}`), { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json() as Promise<Detail>;
}

export default async function PengumumanDetail({ params }: { params: { id: string } }) {
  const data = await getDetail(params.id);
  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="text-sm text-foreground/60 mb-4"><Link href="/" className="hover:underline">← Kembali</Link></div>
        <div className="rounded-xl border border-foreground/10 p-6">Pengumuman tidak ditemukan.</div>
      </div>
    );
  }
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const absolute = `${proto}://${host}/pengumuman/${params.id}`;
  const waText = encodeURIComponent(`${data.judul}\n${absolute}`);
  const waHref = `https://wa.me/?text=${waText}`;
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="text-sm text-foreground/60 mb-4"><Link href="/" className="hover:underline">← Kembali</Link></div>
      <div className="relative overflow-hidden rounded-2xl border border-foreground/10">
        <div className="h-48 bg-foreground/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/megaphone.svg" alt="Megaphone" className="h-full w-auto object-cover opacity-90" />
        </div>
        <div className="p-5 sm:p-6 relative">
          <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
          <div className="relative">
            <h1 className="font-bold text-2xl mb-2">{data.judul}</h1>
            <div className="mb-3 inline-flex items-center gap-2 text-xs text-foreground/60">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path fill="currentColor" d="M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm13 8H4v10h16V10zM6 6v2h12V6H6z" />
              </svg>
              <span>{data.dipublikasikan_pada ? new Date(data.dipublikasikan_pada).toLocaleString() : ''}</span>
              {data.kedaluwarsa_pada ? (
                <>
                  <span>· s.d.</span>
                  <span>{new Date(data.kedaluwarsa_pada).toLocaleString()}</span>
                </>
              ) : null}
            </div>
            <div className="whitespace-pre-wrap text-sm/6 text-foreground/80">{data.isi}</div>
            <div className="mt-5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-sm text-white shadow hover:from-emerald-600 hover:to-teal-600"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.47 3.44 1.3 4.88L2 22l5.24-1.37c1.4.77 3.02 1.21 4.8 1.21 5.52 0 10-4.48 10-10s-4.48-10-10-10zm0 2c4.43 0 8 3.57 8 8s-3.57 8-8 8c-1.5 0-2.9-.42-4.1-1.14l-.3-.18-3.08.8.82-3.01-.2-.31C4.44 15.66 4 14.12 4 12c0-4.43 3.57-8 8.04-8zM8.7 7.76c-.18 0-.47.07-.72.35-.24.28-.95.93-.95 2.26s.97 2.62 1.1 2.8c.13.19 1.88 3 4.56 4.09 2.24.89 2.7.72 3.19.67.49-.05 1.57-.64 1.79-1.26.22-.61.22-1.14.16-1.25-.06-.1-.24-.16-.5-.29s-1.57-.77-1.81-.85c-.24-.09-.42-.14-.6.14-.19.28-.69.85-.85 1.02-.16.18-.31.2-.57.07-.26-.13-1.07-.39-2.04-1.23-.75-.64-1.25-1.43-1.4-1.67-.15-.25-.02-.38.11-.51.11-.11.26-.29.37-.44.12-.15.16-.25.24-.41.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.77-1.83-.2-.49-.41-.44-.59-.45z"/></svg>
                Bagikan ke WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
