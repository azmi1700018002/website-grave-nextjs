-- Skema Postgres E‑Makam (Bahasa Indonesia)
-- Penggunaan: psql -U <user> -d <database> -f db/schema.sql

-- Ekstensi (opsional, direkomendasikan)
CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;     -- teks case-insensitive (email)

-- Tipe ENUM
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'peran_pengguna') THEN
    CREATE TYPE peran_pengguna AS ENUM ('admin','staff');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_pendaftaran') THEN
    CREATE TYPE status_pendaftaran AS ENUM ('diajukan','ditinjau','disetujui','ditolak','dibatalkan');
  END IF;
END$$;

-- Pengguna (Admin/Staff)
CREATE TABLE IF NOT EXISTS pengguna (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email            CITEXT UNIQUE,
  sandi_hash       TEXT,
  nama             TEXT NOT NULL,
  no_hp            TEXT,
  peran            peran_pengguna NOT NULL,
  aktif            BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- (Migrasi aman) Izinkan penggunan multi-role: kolom peran lama dibuat opsional
ALTER TABLE pengguna ALTER COLUMN peran DROP NOT NULL;

-- Tabel Peran (role) fleksibel
CREATE TABLE IF NOT EXISTS peran (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama             TEXT NOT NULL UNIQUE,
  deskripsi        TEXT,
  aktif            BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Relasi banyak-ke-banyak: pengguna <> peran
CREATE TABLE IF NOT EXISTS pengguna_peran (
  pengguna_id      UUID NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  peran_id         UUID NOT NULL REFERENCES peran(id) ON DELETE CASCADE,
  ditetapkan_pada  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (pengguna_id, peran_id)
);
CREATE INDEX IF NOT EXISTS idx_pengguna_peran_user ON pengguna_peran (pengguna_id);
CREATE INDEX IF NOT EXISTS idx_pengguna_peran_role ON pengguna_peran (peran_id);

-- Tabel Menu navigasi Back Office
CREATE TABLE IF NOT EXISTS menu (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama             TEXT NOT NULL,
  path             TEXT NOT NULL UNIQUE,      -- contoh: /admin/pendaftaran
  ikon             TEXT,                      -- nama ikon (opsional)
  parent_id        UUID REFERENCES menu(id) ON DELETE SET NULL,
  urutan_tampil    INT NOT NULL DEFAULT 0,
  aktif            BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_menu_parent ON menu (parent_id);

-- Mapping hak akses menu per peran (sederhana)
CREATE TABLE IF NOT EXISTS peran_menu (
  peran_id         UUID NOT NULL REFERENCES peran(id) ON DELETE CASCADE,
  menu_id          UUID NOT NULL REFERENCES menu(id) ON DELETE CASCADE,
  boleh_lihat      BOOLEAN NOT NULL DEFAULT TRUE,
  boleh_buat       BOOLEAN NOT NULL DEFAULT FALSE,
  boleh_ubah       BOOLEAN NOT NULL DEFAULT FALSE,
  boleh_hapus      BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (peran_id, menu_id)
);
CREATE INDEX IF NOT EXISTS idx_peran_menu_role ON peran_menu (peran_id);
CREATE INDEX IF NOT EXISTS idx_peran_menu_menu ON peran_menu (menu_id);

-- Kontak (landing page)
CREATE TABLE IF NOT EXISTS kontak (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama             TEXT NOT NULL,
  no_hp            TEXT NOT NULL,
  email            TEXT,
  keterangan       TEXT,
  aktif            BOOLEAN NOT NULL DEFAULT TRUE,
  urutan_tampil    INT NOT NULL DEFAULT 0,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Halaman statis (contoh: Tentang Makam)
CREATE TABLE IF NOT EXISTS halaman (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             TEXT UNIQUE NOT NULL,
  judul            TEXT NOT NULL,
  isi              TEXT NOT NULL,
  dipublikasikan   BOOLEAN NOT NULL DEFAULT TRUE,
  dipublikasikan_pada TIMESTAMPTZ,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tata Tertib
CREATE TABLE IF NOT EXISTS tata_tertib (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul            TEXT NOT NULL,
  isi              TEXT NOT NULL,
  urutan_tampil    INT NOT NULL DEFAULT 0,
  aktif            BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Kegiatan Makam
CREATE TABLE IF NOT EXISTS kegiatan (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul            TEXT NOT NULL,
  isi              TEXT NOT NULL,
  url_gambar_sampul TEXT,
  dipublikasikan   BOOLEAN NOT NULL DEFAULT TRUE,
  dipublikasikan_pada TIMESTAMPTZ,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Migrasi aman: hilangkan kolom tanggal jika sebelumnya sudah terlanjur dibuat
ALTER TABLE kegiatan DROP COLUMN IF EXISTS mulai_pada;
ALTER TABLE kegiatan DROP COLUMN IF EXISTS selesai_pada;

-- Pengumuman
CREATE TABLE IF NOT EXISTS pengumuman (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul            TEXT NOT NULL,
  isi              TEXT NOT NULL,
  dipublikasikan   BOOLEAN NOT NULL DEFAULT TRUE,
  dipublikasikan_pada TIMESTAMPTZ,
  kedaluwarsa_pada TIMESTAMPTZ,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Pendaftaran Makam
CREATE TABLE IF NOT EXISTS pendaftaran_makam (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_meninggal   TEXT NOT NULL,
  tanggal_meninggal DATE NOT NULL,
  ahli_waris_nama  TEXT NOT NULL,
  ahli_waris_alamat TEXT NOT NULL,
  ahli_waris_hp    TEXT NOT NULL,
  nomor_makam      TEXT,
  status           status_pendaftaran NOT NULL DEFAULT 'diajukan',
  diajukan_pada    TIMESTAMPTZ NOT NULL DEFAULT now(),
  ditinjau_oleh    UUID REFERENCES pengguna(id) ON DELETE SET NULL,
  disetujui_pada   TIMESTAMPTZ,
  ditolak_pada     TIMESTAMPTZ,
  catatan          TEXT,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now(),
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Lampiran berkas pendaftaran
CREATE TABLE IF NOT EXISTS berkas_pendaftaran (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pendaftaran_id   UUID NOT NULL REFERENCES pendaftaran_makam(id) ON DELETE CASCADE,
  url_berkas       TEXT NOT NULL,
  tipe_berkas      TEXT,
  diunggah_pada    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Jejak audit
CREATE TABLE IF NOT EXISTS jejak_audit (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aktor_pengguna_id UUID REFERENCES pengguna(id) ON DELETE SET NULL,
  jenis_entitas    TEXT NOT NULL,
  id_entitas       UUID NOT NULL,
  aksi             TEXT NOT NULL,
  payload          JSONB,
  dibuat_pada      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indeks
CREATE INDEX IF NOT EXISTS idx_pendaftaran_status
  ON pendaftaran_makam (status);

CREATE INDEX IF NOT EXISTS idx_kegiatan_publikasi
  ON kegiatan (dipublikasikan, dipublikasikan_pada);

CREATE INDEX IF NOT EXISTS idx_pengumuman_publikasi
  ON pengumuman (dipublikasikan, dipublikasikan_pada, kedaluwarsa_pada);

CREATE INDEX IF NOT EXISTS idx_jejak_audit_entitas
  ON jejak_audit (jenis_entitas, id_entitas);

-- (Opsional) Tambahkan indeks pada nomor_makam bila diperlukan performa

-- Seed minimal
INSERT INTO pengguna (email, nama, peran)
VALUES
  ('admin@emakam.local', 'Administrator', 'admin'),
  ('staff@emakam.local', 'Staf Operasional', 'staff')
ON CONFLICT DO NOTHING;

-- Seed peran fleksibel dan mapping awal
INSERT INTO peran (nama, deskripsi) VALUES
  ('admin', 'Administrator sistem'),
  ('staff', 'Staf operasional')
ON CONFLICT (nama) DO NOTHING;

-- Kaitkan pengguna seed ke peran fleksibel (jika ada)
INSERT INTO pengguna_peran (pengguna_id, peran_id)
SELECT u.id, r.id
FROM pengguna u
JOIN peran r ON (
  (u.email = 'admin@emakam.local' AND r.nama = 'admin') OR
  (u.email = 'staff@emakam.local' AND r.nama = 'staff')
)
ON CONFLICT DO NOTHING;

INSERT INTO halaman (slug, judul, isi)
VALUES
  ('tentang-makam', 'Tentang Makam', 'Konten tentang makam...')
ON CONFLICT DO NOTHING;
