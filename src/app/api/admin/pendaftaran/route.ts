import { NextRequest, NextResponse } from "next/server";
import { listPendaftaran } from "@/lib/repo";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pendaftaran", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const statusRaw = searchParams.get("status");
  const status = statusRaw ? statusRaw.toLowerCase().trim() : null;
  const qRaw = searchParams.get("q");
  const q = qRaw ? qRaw.trim() : "";
  const pageRaw = searchParams.get("page");
  const limitRaw = searchParams.get("limit");
  const hasPaged = pageRaw !== null || limitRaw !== null;
  let page = Math.max(1, parseInt(pageRaw || "1", 10) || 1);
  let limit = Math.max(1, Math.min(100, parseInt(limitRaw || "20", 10) || 20));
  const offset = (page - 1) * limit;

  const validStatuses = ["diajukan","ditinjau","disetujui","ditolak","dibatalkan"] as const;
  const hasStatus = !!status && (validStatuses as readonly string[]).includes(status as string);
  const hasQ = q.length > 0;

  if (hasStatus || hasQ || hasPaged) {
    let selectCols = "id, nama_meninggal, to_char(tanggal_meninggal, 'YYYY-MM-DD') as tanggal_meninggal, ahli_waris_nama, ahli_waris_alamat, ahli_waris_hp, nomor_makam, status, to_char(diajukan_pada, 'YYYY-MM-DD HH24:MI') as diajukan_pada, to_char(disetujui_pada, 'YYYY-MM-DD HH24:MI') as disetujui_pada, to_char(ditolak_pada, 'YYYY-MM-DD HH24:MI') as ditolak_pada, catatan";
    let sql = `SELECT ${hasPaged ? `${selectCols}, count(*) OVER() AS total` : selectCols} FROM pendaftaran_makam`;
    const where: string[] = [];
    const vals: any[] = [];
    if (hasStatus) { where.push(`status = $${vals.length + 1}::status_pendaftaran`); vals.push(status); }
    if (hasQ) {
      const idx = vals.length + 1;
      where.push(`(nama_meninggal ILIKE $${idx} OR ahli_waris_nama ILIKE $${idx} OR ahli_waris_alamat ILIKE $${idx} OR ahli_waris_hp ILIKE $${idx} OR COALESCE(nomor_makam,'') ILIKE $${idx})`);
      vals.push(`%${q}%`);
    }
    if (where.length) sql += " WHERE " + where.join(" AND ");
    sql += " ORDER BY diajukan_pada DESC";
    if (hasPaged) {
      vals.push(limit);
      vals.push(offset);
      sql += ` LIMIT $${vals.length - 1} OFFSET $${vals.length}`;
      const res = await query(sql, vals);
      const rows = res?.rows ?? [];
      const total = rows.length ? Number((rows[0] as any).total) : 0;
      return NextResponse.json({ items: rows.map(({ total, ...r }) => r), total, page, limit });
    } else {
      const res = await query(sql, vals);
      return NextResponse.json(res?.rows ?? []);
    }
  }

  const data = await listPendaftaran(200);
  return NextResponse.json(data);
}
