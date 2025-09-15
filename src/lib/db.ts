import type { Pool } from "pg";

let pool: Pool | null = null;

function getPool(): Pool | null {
  if (pool !== null) return pool;
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool: PgPool } = require("pg") as typeof import("pg");
    pool = new PgPool({ connectionString: url });
    return pool;
  } catch {
    return null;
  }
}

export async function query<T = unknown>(text: string, params?: unknown[]): Promise<{ rows: T[] } | null> {
  const p = getPool();
  if (!p) return null;
  return p.query(text, params);
}

export function hasDb(): boolean {
  return !!getPool();
}
