import crypto from "crypto";

function b64url(input: Buffer | string) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function b64urlJson(obj: unknown) {
  return b64url(JSON.stringify(obj));
}

export function signJwt(payload: Record<string, unknown>, secret: string, opts?: { expiresInSeconds?: number }) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    iat: now,
    ...(opts?.expiresInSeconds ? { exp: now + opts.expiresInSeconds } : {}),
    ...payload,
  };
  const data = `${b64urlJson(header)}.${b64urlJson(body)}`;
  const sig = crypto.createHmac("sha256", secret).update(data).digest();
  return `${data}.${b64url(sig)}`;
}

export function verifyJwt<T = unknown>(token: string, secret: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const expected = b64url(crypto.createHmac("sha256", secret).update(`${h}.${p}`).digest());
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(s))) return null;
  try {
    const json = JSON.parse(Buffer.from(p, "base64").toString());
    if (json.exp && Math.floor(Date.now() / 1000) > json.exp) return null;
    return json as T;
  } catch {
    return null;
  }
}
