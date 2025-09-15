import { headers } from "next/headers";

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const base = process.env.NEXT_PUBLIC_BASE_URL || `${proto}://${host}`;
  return `${base}${path}`;
}

export async function fetchApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const h = headers();
  const cookie = h.get("cookie");
  const url = apiUrl(path);
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers || {}),
      ...(cookie ? { cookie } : {}),
      'accept': 'application/json',
    },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
}
