import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { signJwt } from "@/lib/jwt";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) return NextResponse.json({ error: "Email/password wajib" }, { status: 400 });
  if (!hasDb()) {
    const fbEmail = (process.env.FALLBACK_ADMIN_EMAIL || '').toLowerCase();
    const fbPass = process.env.FALLBACK_ADMIN_PASSWORD || '';
    if (fbEmail && fbPass && email === fbEmail && password === fbPass) {
      const secret = process.env.AUTH_SECRET || "dev-secret";
      const token = signJwt({ sub: "fallback-admin", email: fbEmail, roles: ["admin"] }, secret, { expiresInSeconds: 60 * 60 * 8 });
      const resOk = NextResponse.json({ ok: true, token, fallback: true });
      resOk.cookies.set("token", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
      return resOk;
    }
    return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  }
  const res = await query<{ id: string; email: string; sandi_hash: string | null; nama: string }>(
    "SELECT id, email, sandi_hash, nama FROM pengguna WHERE email = $1 AND aktif = true LIMIT 1",
    [email]
  );
  const user = res?.rows?.[0];
  if (!user || !user.sandi_hash || !verifyPassword(password, user.sandi_hash)) {
    return NextResponse.json({ error: "Kredensial salah" }, { status: 401 });
  }
  const roleRes = await query<{ nama: string }>(
    `SELECT r.nama FROM pengguna_peran up JOIN peran r ON r.id = up.peran_id WHERE up.pengguna_id = $1 AND r.aktif = true`,
    [user.id]
  );
  const roles = (roleRes?.rows ?? []).map((r) => r.nama);
  const secret = process.env.AUTH_SECRET || "dev-secret";
  const token = signJwt({ sub: user.id, email: user.email, roles }, secret, { expiresInSeconds: 60 * 60 * 8 });
  const resOk = NextResponse.json({ ok: true, token });
  resOk.cookies.set("token", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return resOk;
}
