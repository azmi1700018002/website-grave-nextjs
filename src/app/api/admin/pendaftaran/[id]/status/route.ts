import { NextRequest, NextResponse } from "next/server";
import { setStatusPendaftaran } from "@/lib/repo";
import { hasDb } from "@/lib/db";
import { getAuth } from "@/lib/auth";
import { permissionAllowed } from "@/lib/permissions";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await permissionAllowed(auth.roles || [], "/admin/pendaftaran", "ubah");
  if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = params.id;
  const body = await req.json().catch(() => ({}));
  const status = body.status as "ditinjau" | "disetujui" | "ditolak" | undefined;
  if (!status) return NextResponse.json({ error: "status wajib" }, { status: 400 });
  await setStatusPendaftaran(id, status);
  return NextResponse.json({ ok: true });
}
