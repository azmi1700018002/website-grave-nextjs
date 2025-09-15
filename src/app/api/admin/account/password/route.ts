import { NextRequest, NextResponse } from "next/server";
import { hasDb, query } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { verifyPassword, hashPassword } from "@/lib/password";

export async function PATCH(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const current = String(body.current_password || "");
  const next = String(body.new_password || "");
  if (!current || !next) return NextResponse.json({ error: "current_password dan new_password wajib" }, { status: 400 });
  if (next.length < 8) return NextResponse.json({ error: "Password baru minimal 8 karakter" }, { status: 400 });
  const res = await query<{ id: string; sandi_hash: string | null }>("SELECT id, sandi_hash FROM pengguna WHERE id = $1 AND aktif = true", [auth.sub]);
  const user = res?.rows?.[0];
  if (!user || !user.sandi_hash) return NextResponse.json({ error: "Pengguna tidak valid" }, { status: 400 });
  if (!verifyPassword(current, user.sandi_hash)) return NextResponse.json({ error: "Password saat ini salah" }, { status: 400 });
  const newHash = hashPassword(next, "bcrypt");
  await query("UPDATE pengguna SET sandi_hash = $1, diperbarui_pada = now() WHERE id = $2", [newHash, user.id]);
  return NextResponse.json({ ok: true });
}

