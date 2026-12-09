import pg from "pg";

import { env } from "../env.js";

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (pool) return pool;

  if (!env.databaseUrl) {
    throw new Error("DATABASE_URL is not set. Add the unified Neon Postgres URL to server/.env.");
  }

  const max = Number(process.env.DB_POOL_MAX ?? 10);
  pool = new Pool({
    connectionString: env.databaseUrlUnpooled || env.databaseUrl,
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

