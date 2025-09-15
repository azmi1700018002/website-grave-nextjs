import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";
import { hasDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");
  if (!path) return NextResponse.json({ error: "path wajib" }, { status: 400 });
  const roles = auth.roles || [];
  const [lihat, buat, ubah, hapus] = await Promise.all([
    permissionAllowed(roles, path, "lihat"),
    permissionAllowed(roles, path, "buat"),
    permissionAllowed(roles, path, "ubah"),
    permissionAllowed(roles, path, "hapus"),
  ]);
  return NextResponse.json({ lihat, buat, ubah, hapus });
}
