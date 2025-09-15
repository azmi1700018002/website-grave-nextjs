import { cookies, headers } from "next/headers";
import { verifyJwt } from "@/lib/jwt";

export type AuthPayload = { sub: string; email?: string; roles: string[] };

export async function getAuth(): Promise<AuthPayload | null> {
  const cookieStore = await cookies();
  const h = await headers();
  const bearer = h.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = cookieStore.get("token")?.value || bearer;
  if (!token) return null;
  const secret = process.env.AUTH_SECRET || "dev-secret";
  const payload = verifyJwt<AuthPayload>(token, secret);
  if (!payload || !Array.isArray(payload.roles)) return null;
  return payload;
}
