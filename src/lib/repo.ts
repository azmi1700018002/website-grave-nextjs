import { query, hasDb } from "@/lib/db";

export type Pendaftaran = {
  id: string;
  nama_meninggal: string;
  tanggal_meninggal: string;
  ahli_waris_nama: string;
  ahli_waris_alamat: string;
  ahli_waris_hp: string;
  nomor_makam: string | null;
  status: string;
  diajukan_pada: string;
};

export async function getTentangMakam() {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query<{ slug: string; judul: string; isi: string }>(
    "SELECT slug, judul, isi FROM halaman WHERE slug = $1 AND dipublikasikan = true LIMIT 1",
    ["tentang-makam"]
  );
  return res?.rows?.[0] ?? null;
}

export async function getTataTertib() {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query("SELECT id, judul, isi FROM tata_tertib WHERE aktif = true ORDER BY urutan_tampil ASC, dibuat_pada DESC");
  return res?.rows ?? [];
}

export async function getKegiatan() {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query("SELECT id, judul, isi, url_gambar_sampul FROM kegiatan WHERE dipublikasikan = true ORDER BY dipublikasikan_pada DESC NULLS LAST, dibuat_pada DESC");
  return res?.rows ?? [];
}

export async function getPengumuman() {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query(
    "SELECT id, judul, isi FROM pengumuman WHERE dipublikasikan = true AND (kedaluwarsa_pada IS NULL OR kedaluwarsa_pada > now()) ORDER BY dipublikasikan_pada DESC NULLS LAST, dibuat_pada DESC"
  );
  return res?.rows ?? [];
}

export async function getKontak() {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query("SELECT id, nama, no_hp, email, keterangan FROM kontak WHERE aktif = true ORDER BY urutan_tampil ASC, dibuat_pada DESC");
  return res?.rows ?? [];
}

export async function buatPendaftaran(data: {
  nama_meninggal: string;
  tanggal_meninggal: string;
  ahli_waris_nama: string;
  ahli_waris_alamat: string;
  ahli_waris_hp: string;
  nomor_makam?: string | null;
}) {
  if (!hasDb()) {
    throw new Error("DB unavailable");
  }
  const res = await query(
    `INSERT INTO pendaftaran_makam
     (nama_meninggal, tanggal_meninggal, ahli_waris_nama, ahli_waris_alamat, ahli_waris_hp, nomor_makam)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id`,
    [
      data.nama_meninggal,
      data.tanggal_meninggal,
      data.ahli_waris_nama,
      data.ahli_waris_alamat,
      data.ahli_waris_hp,
      data.nomor_makam ?? null,
    ]
  );
  return { ok: true, id: res?.rows?.[0]?.id } as const;
}

export async function listPendaftaran(limit = 50): Promise<Pendaftaran[]> {
  if (!hasDb()) throw new Error("DB unavailable");
  const res = await query<Pendaftaran>(
    "SELECT id, nama_meninggal, to_char(tanggal_meninggal, 'YYYY-MM-DD') as tanggal_meninggal, ahli_waris_nama, ahli_waris_alamat, ahli_waris_hp, nomor_makam, status, to_char(diajukan_pada, 'YYYY-MM-DD" +
      " HH24:MI') as diajukan_pada FROM pendaftaran_makam ORDER BY diajukan_pada DESC LIMIT $1",
    [limit]
  );
  return res?.rows ?? [];
}

export async function setStatusPendaftaran(id: string, status: "ditinjau" | "disetujui" | "ditolak") {
  if (!hasDb()) return { ok: true, mock: true } as const;
  await query(
    `UPDATE pendaftaran_makam
     SET status = $1::status_pendaftaran,
         disetujui_pada = CASE WHEN $1::status_pendaftaran = 'disetujui' THEN now() ELSE disetujui_pada END,
         ditolak_pada    = CASE WHEN $1::status_pendaftaran = 'ditolak' THEN now() ELSE ditolak_pada END,
         diperbarui_pada = now()
     WHERE id = $2`,
    [status, id]
  );
  return { ok: true } as const;
}
