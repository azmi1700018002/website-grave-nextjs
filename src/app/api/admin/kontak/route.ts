import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kontak", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, nama, no_hp, email, keterangan FROM kontak WHERE aktif = true ORDER BY urutan_tampil ASC, dibuat_pada DESC");
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kontak", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.nama || !body.no_hp) return NextResponse.json({ error: "nama & no_hp wajib" }, { status: 400 });
  await query("INSERT INTO kontak (nama, no_hp, email, keterangan) VALUES ($1,$2,$3,$4)", [body.nama, body.no_hp, body.email ?? null, body.keterangan ?? null]);
  return NextResponse.json({ ok: true });
}
