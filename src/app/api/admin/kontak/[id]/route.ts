import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kontak", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, nama, no_hp, email, keterangan FROM kontak WHERE id = $1", [params.id]);
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kontak", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { nama, no_hp, email, keterangan } = body as { nama?: string; no_hp?: string; email?: string | null; keterangan?: string | null };
  const sets: string[] = [];
  const vals: (string | null)[] = [];
  if (nama) { sets.push("nama = $" + (sets.length + 1)); vals.push(nama); }
  if (no_hp) { sets.push("no_hp = $" + (sets.length + 1)); vals.push(no_hp); }
  if (typeof email !== 'undefined') { sets.push("email = $" + (sets.length + 1)); vals.push(email); }
  if (typeof keterangan !== 'undefined') { sets.push("keterangan = $" + (sets.length + 1)); vals.push(keterangan); }
  if (!sets.length) return NextResponse.json({ error: "tidak ada perubahan" }, { status: 400 });
  vals.push(params.id);
  await query(`UPDATE kontak SET ${sets.join(", ")} WHERE id = $${vals.length}`, vals);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kontak", "hapus");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await query("DELETE FROM kontak WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
