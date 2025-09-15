import { Section } from "@/components/Section";
import ThemeToggle from "@/components/ThemeToggle";
import ScrollReveal from "@/components/ScrollReveal";
import Link from "next/link";
import FormulirPendaftaran from "@/components/FormulirPendaftaran";
// Fetch via API for consistency
import { apiUrl } from "@/lib/api";
import { headers } from "next/headers";
async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), { cache: "no-store" });
  if (!res.ok) throw new Error("Gagal memuat " + path);
  return res.json();
}
type Tertib = { id: string; judul: string; isi: string };
type Kegiatan = { id: string; judul: string; isi: string; url_gambar_sampul: string | null };
type Pengumuman = { id: string; judul: string; isi: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null };
type Kontak = { id: string; nama: string; no_hp: string; email: string | null; keterangan: string | null };

export default async function Home() {
  type Tentang = { slug: string; judul: string; isi: string };
  const [tentang, tertib, kegiatan, pengumuman, kontak] = await Promise.all([
    fetchJson<Tentang>(`/api/tentang`),
    fetchJson<Tertib[]>(`/api/tata-tertib`),
    fetchJson<Kegiatan[]>(`/api/kegiatan`),
    fetchJson<Pengumuman[]>(`/api/pengumuman`),
    fetchJson<Kontak[]>(`/api/kontak`),
  ]);

  const stats = {
    tertib: tertib.length,
    kegiatan: kegiatan.length,
    pengumuman: pengumuman.length,
    kontak: kontak.length,
  };
  const t = tentang as { judul?: string; isi?: string } | null;
  const heroTitle = (t && t.judul) || "E‑Makam";
  const heroSubtitle = (t && t.isi)
    ? String(t.isi).slice(0, 140) + (String(t.isi).length > 140 ? "…" : "")
    : "Sistem pendaftaran makam modern. Mudah, cepat, dan transparan.";

  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const base = `${proto}://${host}`;

  return (
    <div className="min-h-screen">
      <ScrollReveal />
      <div className="fixed bottom-4 right-4 z-20">
        <ThemeToggle className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-lg px-4 py-2 hover:from-cyan-500 hover:to-emerald-500 transition" />
      </div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-grid opacity-[0.35]" />
        <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-300 blur-3xl opacity-35 animate-blob" />
        <div className="absolute top-40 -right-10 h-64 w-64 rounded-full bg-gradient-to-tr from-emerald-300 to-cyan-400 blur-3xl opacity-30 animate-blob delay-2" />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 relative">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div data-reveal className="reveal">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 to-emerald-400">
                {heroTitle}
              </h1>
              <p className="mt-4 text-base/7 sm:text-lg/8 text-foreground/70">
                {heroSubtitle}
              </p>
              <div className="mt-8 flex gap-3">
                <a href="#formulir" className="inline-flex items-center rounded-md bg-cyan-600 px-4 py-2 text-white shadow hover:bg-cyan-500 transition-colors">Daftar Sekarang</a>
                <a href="#tentang" className="inline-flex items-center rounded-md px-4 py-2 border border-foreground/20 hover:bg-foreground/5 transition-colors">Pelajari</a>
              </div>
            </div>
            <div className="justify-self-center md:justify-self-end reveal" data-reveal>
              <div className="relative">
                <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-300 blur-2xl opacity-40 animate-blob" />
                <div className="absolute inset-0 rounded-full border border-foreground/10" />
              </div>
            </div>
          </div>
          {/* Feature cards */}
          <div className="mt-14 grid gap-4 sm:grid-cols-2">
            <a href="#tata-tertib" className="hover-card rounded-xl border border-foreground/10 p-4 glass reveal" data-reveal>
              <div className="font-semibold">Tata Tertib</div>
              <p className="text-sm/6 text-foreground/70">{stats.tertib} butir tata tertib berlaku.</p>
            </a>
            <a href="#kegiatan" className="hover-card rounded-xl border border-foreground/10 p-4 glass reveal" data-reveal>
              <div className="font-semibold">Kegiatan</div>
              <p className="text-sm/6 text-foreground/70">{stats.kegiatan} kegiatan terbaru.</p>
            </a>
            <a href="#pengumuman" className="hover-card rounded-xl border border-foreground/10 p-4 glass reveal" data-reveal>
              <div className="font-semibold">Pengumuman</div>
              <p className="text-sm/6 text-foreground/70">{stats.pengumuman} pengumuman aktif.</p>
            </a>
            <a href="#formulir" className="hover-card rounded-xl border border-foreground/10 p-4 glass reveal" data-reveal>
              <div className="font-semibold">Pendaftaran Mudah</div>
              <p className="text-sm/6 text-foreground/70">Ajukan permohonan secara cepat dan transparan.</p>
            </a>
          </div>
          {/* Stats strip */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-foreground/10 p-3 text-center reveal" data-reveal>
              <div className="text-2xl font-bold">{stats.tertib}</div>
              <div className="text-xs text-foreground/60">Tata Tertib</div>
            </div>
            <div className="rounded-lg border border-foreground/10 p-3 text-center reveal" data-reveal>
              <div className="text-2xl font-bold">{stats.kegiatan}</div>
              <div className="text-xs text-foreground/60">Kegiatan</div>
            </div>
            <div className="rounded-lg border border-foreground/10 p-3 text-center reveal" data-reveal>
              <div className="text-2xl font-bold">{stats.pengumuman}</div>
              <div className="text-xs text-foreground/60">Pengumuman</div>
            </div>
            <div className="rounded-lg border border-foreground/10 p-3 text-center reveal" data-reveal>
              <div className="text-2xl font-bold">{stats.kontak}</div>
              <div className="text-xs text-foreground/60">Kontak</div>
            </div>
          </div>
        </div>
      </section>

      <Section id="tentang" title="Tentang Makam">
        <div className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5 sm:p-6">
          <div className="pointer-events-none absolute -inset-1 opacity-10 blur-2xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
          <div className="relative">
            {t?.judul ? <h3 className="font-semibold text-lg mb-2">{t.judul}</h3> : null}
            <div className="whitespace-pre-wrap text-sm/6 text-foreground/80">
              {t?.isi || "Konten tentang makam belum tersedia."}
            </div>
          </div>
        </div>
      </Section>

      <Section id="tata-tertib" title="Tata Tertib">
        <ul className="grid sm:grid-cols-2 gap-4">
          {tertib.map((r: Tertib, i: number) => (
            <li key={r.id ?? i} className="relative overflow-hidden rounded-2xl border border-foreground/10 p-5">
              <div className="pointer-events-none absolute -inset-1 opacity-10 blur-xl bg-gradient-to-tr from-emerald-300 to-cyan-400" />
              <div className="relative">
                <h3 className="font-semibold mb-2 text-lg leading-snug">{r.judul}</h3>
                <p className="whitespace-pre-wrap text-foreground/70 text-sm/6">{r.isi}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="kegiatan" title="Kegiatan Makam">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kegiatan.map((k: Kegiatan) => (
            <div key={k.id} className="rounded-2xl border border-foreground/10 overflow-hidden hover-card">
              {k.url_gambar_sampul ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={k.url_gambar_sampul} alt="Kegiatan" className="h-40 w-full object-cover" />
              ) : (
                <div className="h-40 w-full bg-foreground/5" />
              )}
              <div className="p-4">
                <h3 className="font-semibold mb-1">{k.judul}</h3>
                <div className="mt-2">
                  <Link href={`/kegiatan/${k.id}`} className="inline-flex items-center gap-2 rounded-md border border-foreground/15 px-3 py-1.5 text-sm hover:bg-foreground/5 transition">
                    Selengkapnya
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="pengumuman" title="Pengumuman">
        <ul className="grid md:grid-cols-2 gap-4">
          {pengumuman.map((p: Pengumuman) => (
            <li key={p.id} className="relative overflow-hidden rounded-2xl border border-foreground/10">
              <div className="pointer-events-none absolute -inset-1 opacity-10 blur-xl bg-gradient-to-tr from-cyan-400 to-emerald-300" />
              {/* Gambar statis TOA/meghaphone */}
              <div className="h-36 w-full bg-foreground/5 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/megaphone.svg" alt="Megaphone" className="h-full w-auto object-cover opacity-90" />
              </div>
              <div className="relative p-5">
                <h3 className="font-semibold text-lg leading-snug">{p.judul}</h3>
                <p className="mt-1 text-xs text-foreground/60">
                  {p.dipublikasikan_pada ? new Date(p.dipublikasikan_pada).toLocaleString() : ''}
                  {p.kedaluwarsa_pada ? ` · s.d. ${new Date(p.kedaluwarsa_pada).toLocaleString()}` : ''}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Link href={`/pengumuman/${p.id}`} className="inline-flex items-center gap-2 rounded-md border border-foreground/15 px-3 py-1.5 text-sm hover:bg-foreground/5 transition">
                    Selengkapnya
                  </Link>
                  {(() => {
                    const shareUrl = `${base}/pengumuman/${p.id}`;
                    const waText = encodeURIComponent(`${p.judul}\n${shareUrl}`);
                    const waHref = `https://wa.me/?text=${waText}`;
                    return (
                      <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-sm text-white shadow hover:from-emerald-600 hover:to-teal-600">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.47 3.44 1.3 4.88L2 22l5.24-1.37c1.4.77 3.02 1.21 4.8 1.21 5.52 0 10-4.48 10-10s-4.48-10-10-10zm0 2c4.43 0 8 3.57 8 8s-3.57 8-8 8c-1.5 0-2.9-.42-4.1-1.14l-.3-.18-3.08.8.82-3.01-.2-.31C4.44 15.66 4 14.12 4 12c0-4.43 3.57-8 8.04-8zM8.7 7.76c-.18 0-.47.07-.72.35-.24.28-.95.93-.95 2.26s.97 2.62 1.1 2.8c.13.19 1.88 3 4.56 4.09 2.24.89 2.7.72 3.19.67.49-.05 1.57-.64 1.79-1.26.22-.61.22-1.14.16-1.25-.06-.1-.24-.16-.5-.29s-1.57-.77-1.81-.85c-.24-.09-.42-.14-.6.14-.19.28-.69.85-.85 1.02-.16.18-.31.2-.57.07-.26-.13-1.07-.39-2.04-1.23-.75-.64-1.25-1.43-1.4-1.67-.15-.25-.02-.38.11-.51.11-.11.26-.29.37-.44.12-.15.16-.25.24-.41.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.77-1.83-.2-.49-.41-.44-.59-.45z"/></svg>
                        Share WA
                      </a>
                    );
                  })()}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <FormulirPendaftaran />

      <Section id="kontak" title="Contact Person">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kontak.map((c: Kontak) => (
            <div key={c.id} className="glass rounded-xl p-5">
              <div className="font-semibold">{c.nama}</div>
              <div className="text-sm/6 text-foreground/70">{c.keterangan}</div>
              <div className="mt-2 text-sm/6"><span className="text-foreground/60">HP:</span> {c.no_hp}</div>
              {c.email ? (
                <div className="text-sm/6"><span className="text-foreground/60">Email:</span> {c.email}</div>
              ) : null}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
