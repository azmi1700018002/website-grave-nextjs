import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/roles", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, nama, deskripsi, aktif FROM peran WHERE id = $1", [params.id]);
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/roles", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { nama, deskripsi, aktif } = body as { nama?: string; deskripsi?: string | null; aktif?: boolean };
  const sets: string[] = [];
  const vals: (string | boolean | null)[] = [];
  if (nama) { sets.push("nama = $" + (sets.length + 1)); vals.push(nama); }
  if (typeof deskripsi !== 'undefined') { sets.push("deskripsi = $" + (sets.length + 1)); vals.push(deskripsi); }
  if (typeof aktif === 'boolean') { sets.push("aktif = $" + (sets.length + 1)); vals.push(aktif); }
  if (!sets.length) return NextResponse.json({ error: "tidak ada perubahan" }, { status: 400 });
  vals.push(params.id);
  await query(`UPDATE peran SET ${sets.join(", ")} WHERE id = $${vals.length}`, vals);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/roles", "hapus");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await query("DELETE FROM peran WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
