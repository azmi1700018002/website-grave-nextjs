import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";
import { hashPassword } from "@/lib/password";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/users", "lihat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query(
    `SELECT u.id, u.email, u.nama, u.no_hp as no_hp, u.aktif,
            COALESCE(ARRAY_AGG(r.nama) FILTER (WHERE r.nama IS NOT NULL), '{}') AS roles
     FROM pengguna u
     LEFT JOIN pengguna_peran up ON up.pengguna_id = u.id
     LEFT JOIN peran r ON r.id = up.peran_id
     GROUP BY u.id
     ORDER BY u.dibuat_pada ASC`
  );
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/users", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { email, nama, no_hp, password, aktif, roles }: { email?: string; nama?: string; no_hp?: string; password?: string; aktif?: boolean; roles?: string[] } = body;
  if (!email || !nama || !password) return NextResponse.json({ error: "email, nama, password wajib" }, { status: 400 });
  const passHash = hashPassword(password, "bcrypt");
  const insert = await query<{ id: string }>(
    "INSERT INTO pengguna (email, nama, sandi_hash, no_hp, aktif) VALUES ($1,$2,$3,$4,COALESCE($5,true)) RETURNING id",
    [email.toLowerCase(), nama, passHash, no_hp || null, typeof aktif === "boolean" ? aktif : true]
  );
  const userId = insert?.rows?.[0]?.id;
  if (!userId) return NextResponse.json({ error: "gagal membuat user" }, { status: 500 });
  if (roles && roles.length) {
    // map role names to ids, then insert mapping
    const r = await query<{ id: string }>("SELECT id FROM peran WHERE nama = ANY($1::text[])", [roles]);
    const ids = (r?.rows ?? []).map((x) => x.id);
    for (const rid of ids) {
      await query("INSERT INTO pengguna_peran (pengguna_id, peran_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [userId, rid]);
    }
  }
  return NextResponse.json({ ok: true, id: userId });
}
