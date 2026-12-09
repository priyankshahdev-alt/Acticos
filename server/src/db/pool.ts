import pg from "pg";

import { env } from "../env.js";

const { Pool } = pg;

let pool: pg.Pool | null = null;

/**
 * Neon's pooled endpoint (PgBouncer) rejects the `options` startup parameter
 * used below to pin the search_path, so a pooled URL cannot be used here.
 * The direct endpoint shares the same credentials; swapping the host back is
 * enough to keep a single DATABASE_URL working.
 */
function directConnectionString(raw: string): string {
  if (!raw) return raw;
  try {
    const url = new URL(raw);
    if (url.hostname.includes("-pooler.")) {
      url.hostname = url.hostname.replace("-pooler.", ".");
    }
    return url.toString();
  } catch {
    return raw;
  }
}

export function getPool(): pg.Pool {
  if (pool) return pool;

  if (!env.databaseUrl) {
    throw new Error("DATABASE_URL is not set. Add the unified Neon Postgres URL to server/.env.");
  }

  const max = Number(process.env.DB_POOL_MAX ?? 10);
  pool = new Pool({
    connectionString: directConnectionString(env.databaseUrlUnpooled || env.databaseUrl),
    max: Number.isFinite(max) && max > 0 ? max : 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 15_000,
    // International still uses unqualified table names. Sports (Drizzle) and
    // admin queries are schema-qualified, so this default is safe for them.
    options: "-c search_path=international,public",
  });

  pool.on("error", (error) => {
    console.error("[db] idle client error:", error.message);
  });

  return pool;
}

export async function closePool(): Promise<void> {
  if (!pool) return;
  await pool.end();
  pool = null;
}

