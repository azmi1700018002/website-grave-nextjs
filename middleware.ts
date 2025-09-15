import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/lib/jwt";

const PROTECTED_PREFIXES = ["/admin", "/api/admin"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();
  if (pathname.startsWith("/admin/login")) return NextResponse.next();

  const token = req.cookies.get("token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return deny(req);
  const secret = process.env.AUTH_SECRET || "dev-secret";
  const payload = verifyJwt<{ sub: string; roles: string[] }>(token, secret);
  if (!payload) return deny(req);
  // Enforce admin-only access to admin routes for now
  const roles = Array.isArray(payload.roles) ? payload.roles : [];
  const allowed = roles.some((r) => r === "admin" || r === "staff");
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!allowed) return forbid(req);
  }
  return NextResponse.next();
}

function deny(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

function forbid(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("error", "forbidden");
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
