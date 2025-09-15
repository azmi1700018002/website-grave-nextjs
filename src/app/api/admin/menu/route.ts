import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const roles = auth.roles || [];
  if (!roles.length) return NextResponse.json([]);
  const res = await query(
    `SELECT DISTINCT m.id, m.nama, m.path, m.ikon, m.parent_id, m.urutan_tampil, m.aktif
     FROM menu m
     JOIN peran_menu pm ON pm.menu_id = m.id AND pm.boleh_lihat = true
     JOIN peran r ON r.id = pm.peran_id AND r.aktif = true
     WHERE r.nama = ANY($1::text[])
     ORDER BY m.parent_id NULLS FIRST, m.urutan_tampil ASC`,
    [roles]
  );
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/menu", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.nama || !body.path) return NextResponse.json({ error: "nama & path wajib" }, { status: 400 });
  await query("INSERT INTO menu (nama, path, ikon, parent_id, urutan_tampil) VALUES ($1,$2,$3,$4,$5)", [body.nama, body.path, body.ikon ?? null, body.parent_id ?? null, body.urutan_tampil ?? 0]);
  return NextResponse.json({ ok: true });
}
