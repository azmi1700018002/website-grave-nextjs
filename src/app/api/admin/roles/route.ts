import { NextRequest, NextResponse } from "next/server";
import { query, hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // allow also when managing users, so user form can fetch roles
  const okRoles = await permissionAllowed(auth.roles || [], "/admin/roles", "lihat");
  const okUsers = await permissionAllowed(auth.roles || [], "/admin/users", "lihat");
  if (!okRoles && !okUsers) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const res = await query("SELECT id, nama, deskripsi, aktif FROM peran ORDER BY dibuat_pada ASC");
  return NextResponse.json(res?.rows ?? []);
}

export async function POST(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB tidak tersedia" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/roles", "buat");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.nama) return NextResponse.json({ error: "nama wajib" }, { status: 400 });
  await query("INSERT INTO peran (nama, deskripsi) VALUES ($1,$2)", [body.nama, body.deskripsi ?? null]);
  return NextResponse.json({ ok: true });
}
