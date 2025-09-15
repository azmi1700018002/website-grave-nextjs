import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import * as bcrypt from "bcryptjs";

function isBcryptHash(stored: string): boolean {
  return /^\$2[aby]\$[0-9]{2}\$/.test(stored);
}

export function hashPassword(password: string, algo: "scrypt" | "bcrypt" = "scrypt"): string {
  if (algo === "bcrypt") {
    const rounds = Number(process.env.BCRYPT_ROUNDS || 10);
    return bcrypt.hashSync(password, rounds);
  }
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `${salt.toString("hex")}.${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (isBcryptHash(stored)) {
    try {
      return bcrypt.compareSync(password, stored);
    } catch {
      return false;
    }
  }
  const [saltHex, hashHex] = stored.split(".");
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const hash = Buffer.from(hashHex, "hex");
  const derived = scryptSync(password, salt, 64);
  return timingSafeEqual(derived, hash);
}
