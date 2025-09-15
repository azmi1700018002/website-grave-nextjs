import { NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const res = await query(
    "SELECT id, judul, isi, dipublikasikan_pada, kedaluwarsa_pada FROM pengumuman WHERE dipublikasikan = true AND (kedaluwarsa_pada IS NULL OR kedaluwarsa_pada > now()) ORDER BY dipublikasikan_pada DESC NULLS LAST, dibuat_pada DESC"
  );
  return NextResponse.json(res?.rows ?? []);
}
