import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pengumuman", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, judul, isi, dipublikasikan_pada, kedaluwarsa_pada FROM pengumuman WHERE id = $1", [params.id]);
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pengumuman", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { judul, isi, dipublikasikan_pada, kedaluwarsa_pada } = body as { judul?: string; isi?: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null };
  if (!judul && !isi) return NextResponse.json({ error: "tidak ada perubahan" }, { status: 400 });
  const sets: string[] = [];
  const vals: (string | null)[] = [];
  if (judul) { sets.push("judul = $" + (sets.length + 1)); vals.push(judul); }
  if (isi) { sets.push("isi = $" + (sets.length + 1)); vals.push(isi); }
  if (typeof dipublikasikan_pada !== 'undefined') { sets.push("dipublikasikan_pada = $" + (sets.length + 1)); vals.push(dipublikasikan_pada); }
  if (typeof kedaluwarsa_pada !== 'undefined') { sets.push("kedaluwarsa_pada = $" + (sets.length + 1)); vals.push(kedaluwarsa_pada); }
  vals.push(params.id);
  await query(`UPDATE pengumuman SET ${sets.join(", ")} WHERE id = $${vals.length}`, vals);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pengumuman", "hapus");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await query("DELETE FROM pengumuman WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
