import { getPool, closePool } from "../src/db/pool.ts";
import { runMigrations } from "../src/db/migrate.ts";

const pool = getPool();
try {
  const applied = await runMigrations(pool);
  if (applied.length === 0) {
    console.log("[migrate] database is already up to date");
  } else {
    console.log(`[migrate] applied ${applied.length} migration(s): ${applied.join(", ")}`);
  }
} finally {
  await closePool();
}
