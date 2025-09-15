import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pendaftaran", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query(
    `SELECT id, nama_meninggal, to_char(tanggal_meninggal, 'YYYY-MM-DD') as tanggal_meninggal, ahli_waris_nama, ahli_waris_alamat, ahli_waris_hp, nomor_makam, status, catatan
     FROM pendaftaran_makam WHERE id = $1`,
    [params.id]
  );
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pendaftaran", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { nama_meninggal, tanggal_meninggal, ahli_waris_nama, ahli_waris_alamat, ahli_waris_hp, nomor_makam, catatan } = body as {
    nama_meninggal?: string; tanggal_meninggal?: string; ahli_waris_nama?: string; ahli_waris_alamat?: string; ahli_waris_hp?: string; nomor_makam?: string | null; catatan?: string | null;
  };
  const sets: string[] = [];
  const vals: (string | null)[] = [];
  if (typeof nama_meninggal !== 'undefined') { sets.push("nama_meninggal = $" + (sets.length + 1)); vals.push(nama_meninggal); }
  if (typeof tanggal_meninggal !== 'undefined') { sets.push("tanggal_meninggal = $" + (sets.length + 1)); vals.push(tanggal_meninggal); }
  if (typeof ahli_waris_nama !== 'undefined') { sets.push("ahli_waris_nama = $" + (sets.length + 1)); vals.push(ahli_waris_nama); }
  if (typeof ahli_waris_alamat !== 'undefined') { sets.push("ahli_waris_alamat = $" + (sets.length + 1)); vals.push(ahli_waris_alamat); }
  if (typeof ahli_waris_hp !== 'undefined') { sets.push("ahli_waris_hp = $" + (sets.length + 1)); vals.push(ahli_waris_hp); }
  if (typeof nomor_makam !== 'undefined') { sets.push("nomor_makam = $" + (sets.length + 1)); vals.push(nomor_makam); }
  if (typeof catatan !== 'undefined') { sets.push("catatan = $" + (sets.length + 1)); vals.push(catatan); }
  if (!sets.length) return NextResponse.json({ error: "tidak ada perubahan" }, { status: 400 });
  vals.push(params.id);
  await query(`UPDATE pendaftaran_makam SET ${sets.join(", ")}, diperbarui_pada = now() WHERE id = $${vals.length}`, vals);
  return NextResponse.json({ ok: true });
}
