import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";
import { hashPassword } from "@/lib/password";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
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
     WHERE u.id = $1
     GROUP BY u.id`,
    [params.id]
  );
  if (!res?.rows?.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(res.rows[0]);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/users", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const { email, nama, no_hp, aktif, password, roles }: { email?: string; nama?: string; no_hp?: string; aktif?: boolean; password?: string; roles?: string[] } = body;
  const sets: string[] = [];
  const vals: (string | boolean)[] = [];
  if (email) { sets.push("email = $" + (sets.length + 1)); vals.push(email.toLowerCase()); }
  if (nama) { sets.push("nama = $" + (sets.length + 1)); vals.push(nama); }
  if (typeof no_hp !== 'undefined') { sets.push("no_hp = $" + (sets.length + 1)); vals.push(no_hp || ""); }
  if (typeof aktif === 'boolean') { sets.push("aktif = $" + (sets.length + 1)); vals.push(aktif); }
  if (password) { sets.push("sandi_hash = $" + (sets.length + 1)); vals.push(hashPassword(password, "bcrypt")); }
  if (sets.length) {
    vals.push(params.id);
    await query(`UPDATE pengguna SET ${sets.join(", ")} WHERE id = $${vals.length}`, vals as (string | boolean)[]);
  }
  if (roles) {
    // reset roles then set new
    await query("DELETE FROM pengguna_peran WHERE pengguna_id = $1", [params.id]);
    if (roles.length) {
      const r = await query<{ id: string }>("SELECT id FROM peran WHERE nama = ANY($1::text[])", [roles]);
      const ids = (r?.rows ?? []).map((x) => x.id);
    for (const rid of ids) {
      await query("INSERT INTO pengguna_peran (pengguna_id, peran_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [params.id, rid]);
    }
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/users", "hapus");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await query("DELETE FROM pengguna WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
