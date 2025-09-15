import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const res = await query(
    `SELECT id, judul, isi, dipublikasikan_pada, kedaluwarsa_pada
     FROM pengumuman
     WHERE id = $1 AND dipublikasikan = true AND (kedaluwarsa_pada IS NULL OR kedaluwarsa_pada > now())
     LIMIT 1`,
    [params.id]
  );
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}
