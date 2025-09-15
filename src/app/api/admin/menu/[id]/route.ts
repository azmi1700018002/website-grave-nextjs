import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/menu", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, nama, path, ikon, parent_id, urutan_tampil, aktif FROM menu WHERE id = $1", [params.id]);
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/menu", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { nama, path, ikon, parent_id, urutan_tampil, aktif } = body as { nama?: string; path?: string; ikon?: string | null; parent_id?: string | null; urutan_tampil?: number; aktif?: boolean };
  const sets: string[] = [];
  const vals: (string | number | boolean | null)[] = [];
  if (nama) { sets.push("nama = $" + (sets.length + 1)); vals.push(nama); }
  if (path) { sets.push("path = $" + (sets.length + 1)); vals.push(path); }
  if (typeof ikon !== 'undefined') { sets.push("ikon = $" + (sets.length + 1)); vals.push(ikon); }
  if (typeof parent_id !== 'undefined') { sets.push("parent_id = $" + (sets.length + 1)); vals.push(parent_id); }
  if (typeof urutan_tampil !== 'undefined') { sets.push("urutan_tampil = $" + (sets.length + 1)); vals.push(urutan_tampil!); }
  if (typeof aktif === 'boolean') { sets.push("aktif = $" + (sets.length + 1)); vals.push(aktif); }
  if (!sets.length) return NextResponse.json({ error: "tidak ada perubahan" }, { status: 400 });
  vals.push(params.id);
  await query(`UPDATE menu SET ${sets.join(", ")} WHERE id = $${vals.length}`, vals);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/menu", "hapus");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await query("DELETE FROM menu WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
