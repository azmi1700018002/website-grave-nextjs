import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pengumuman", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, judul, isi, dipublikasikan_pada, kedaluwarsa_pada FROM pengumuman ORDER BY dipublikasikan_pada DESC NULLS LAST, dibuat_pada DESC");
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pengumuman", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { judul, isi, dipublikasikan_pada, kedaluwarsa_pada } = body as { judul?: string; isi?: string; dipublikasikan_pada?: string | null; kedaluwarsa_pada?: string | null };
  if (!judul || !isi) return NextResponse.json({ error: "judul & isi wajib" }, { status: 400 });
  await query(
    "INSERT INTO pengumuman (judul, isi, dipublikasikan_pada, kedaluwarsa_pada) VALUES ($1,$2,$3,$4)",
    [judul, isi, dipublikasikan_pada || null, kedaluwarsa_pada || null]
  );
  return NextResponse.json({ ok: true });
}
