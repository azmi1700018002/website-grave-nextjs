import { NextResponse } from "next/server";
import { getTentangMakam } from "@/lib/repo";
import { hasDb } from "@/lib/db";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const data = await getTentangMakam();
  return NextResponse.json(data);
}
