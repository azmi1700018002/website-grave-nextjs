import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/permissions", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const roles = await query<{ id: string; nama: string }>(
    "SELECT id, nama FROM peran WHERE aktif = true ORDER BY dibuat_pada ASC"
  );
  const menus = await query<{ id: string; nama: string; path: string }>(
    "SELECT id, nama, path FROM menu WHERE aktif = true ORDER BY urutan_tampil ASC, nama ASC"
  );
  const perms = await query<{ peran_id: string; menu_id: string; boleh_lihat: boolean; boleh_buat: boolean; boleh_ubah: boolean; boleh_hapus: boolean }>(
    "SELECT peran_id, menu_id, boleh_lihat, boleh_buat, boleh_ubah, boleh_hapus FROM peran_menu"
  );
  return NextResponse.json({ roles: roles?.rows ?? [], menus: menus?.rows ?? [], permissions: perms?.rows ?? [] });
}

export async function PATCH(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/permissions", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { peran_id, menu_id, field, value } = body as { peran_id?: string; menu_id?: string; field?: string; value?: boolean };
  if (!peran_id || !menu_id || !field || typeof value !== "boolean") {
    return NextResponse.json({ error: "peran_id, menu_id, field, value wajib" }, { status: 400 });
  }
  if (!['boleh_lihat','boleh_buat','boleh_ubah','boleh_hapus'].includes(field)) {
    return NextResponse.json({ error: "field tidak valid" }, { status: 400 });
  }
  // upsert row then update specific field
  await query(
    "INSERT INTO peran_menu (peran_id, menu_id, boleh_lihat, boleh_buat, boleh_ubah, boleh_hapus) VALUES ($1,$2,false,false,false,false) ON CONFLICT (peran_id, menu_id) DO NOTHING",
    [peran_id, menu_id]
  );
  await query(`UPDATE peran_menu SET ${field} = $1 WHERE peran_id = $2 AND menu_id = $3`, [value, peran_id, menu_id]);
  return NextResponse.json({ ok: true });
}
