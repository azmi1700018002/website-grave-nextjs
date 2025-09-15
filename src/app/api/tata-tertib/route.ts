import { NextResponse } from "next/server";
import { getTataTertib } from "@/lib/repo";
import { hasDb } from "@/lib/db";

export async function GET() {
  if (!hasDb()) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  const data = await getTataTertib();
  return NextResponse.json(data);
}
