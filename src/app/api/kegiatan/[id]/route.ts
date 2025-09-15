import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const res = await query(
    `SELECT id, judul, isi, url_gambar_sampul
     FROM kegiatan
     WHERE id = $1 AND dipublikasikan = true
     LIMIT 1`,
    [params.id]
  );
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

