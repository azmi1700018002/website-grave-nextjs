import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kegiatan", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, judul, isi, url_gambar_sampul FROM kegiatan ORDER BY dipublikasikan_pada DESC NULLS LAST, dibuat_pada DESC");
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/kegiatan", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.judul || !body.isi) return NextResponse.json({ error: "judul & isi wajib" }, { status: 400 });
  await query("INSERT INTO kegiatan (judul, isi, url_gambar_sampul) VALUES ($1,$2,$3)", [body.judul, body.isi, body.url_gambar_sampul ?? null]);
  return NextResponse.json({ ok: true });
}
