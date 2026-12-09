import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

let mode = 'postgres';
let pgPool = null;
let d1 = null;

const PG_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS demo_bookings (
    id SERIAL PRIMARY KEY,
    focus_area TEXT NOT NULL,
    preferred_date TEXT,
    preferred_time TEXT,
    full_name TEXT NOT NULL,
    work_email TEXT NOT NULL,
    company TEXT,
    phone TEXT,
    team_scope TEXT,
    notes TEXT,
    source TEXT DEFAULT 'book-a-demo',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS contact_inquiries (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    phone TEXT,
    service TEXT,
    message TEXT NOT NULL,
    source TEXT DEFAULT 'contact-page',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS career_applications (
    id SERIAL PRIMARY KEY,
    role TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    portfolio_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS team_members (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    bio TEXT NOT NULL,
    photo TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS services_verticals (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    index_label TEXT NOT NULL,
    title TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    metric_value TEXT,
    metric_label TEXT,
    cta_label TEXT,
    deliverables_json TEXT,
    image TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS seo_settings (
    id SERIAL PRIMARY KEY,
    page_key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    og_title TEXT,
    og_description TEXT,
    keywords TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS site_images (
    id SERIAL PRIMARY KEY,
    slot_key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS live_activity (
    id BIGSERIAL PRIMARY KEY,
    kind TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS cms_revision (
    id BIGSERIAL PRIMARY KEY,
    entity TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
];

/**
 * Neon/PgBouncer URLs include libpq-only params that node-postgres does not
 * understand over the wire, and `sslmode=require` logs a verification warning.
 * Keep the connection secure while handing pg a URL it fully supports.
 */
function normalizeConnectionString(connectionString) {
  try {
    const url = new URL(connectionString);
    url.searchParams.delete('channel_binding');
    if (url.searchParams.get('sslmode') === 'require') {
      url.searchParams.set('sslmode', 'verify-full');
    }
    return url.toString();
  } catch {
    return connectionString;
  }
}

export async function connectDatabase() {
  if (!env.databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Run `neon deploy` in the project root to pull the Neon environment, or add DATABASE_URL to server/.env.'
    );
  }

  mode = 'postgres';
  pgPool = new Pool({
    connectionString: normalizeConnectionString(env.databaseUrlUnpooled || env.databaseUrl),
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 15_000,
    // Every Infotech query is unqualified; pin the session to its schema.
    options: '-c search_path=infotech,public',
  });

  // A dropped idle connection (for example when compute scales to zero) must not crash the API.
  pgPool.on('error', (error) => {
    console.error('[DB] Idle client error:', error.message);
  });

  await pgPool.query('CREATE SCHEMA IF NOT EXISTS infotech');
  await pgPool.query('SELECT 1');
  for (const stmt of PG_SCHEMA_STATEMENTS) {
    await pgPool.query(stmt);
  }

  const dbName = new URL(env.databaseUrl).pathname.replace(/^\//, '') || 'neondb';
  console.log(`[DB] Connected to Neon Postgres database "${dbName}".`);
  return { mode };
}

export function getDbMode() {
  return mode;
}

/**
 * Execute an INSERT query using `$1, $2, ...` placeholders and return the inserted row id.
 * The second argument is kept for backwards compatibility with older call sites.
 */
export async function insertRow(sqlPostgres, _sqlSqlite, params) {
  const res = await pgPool.query(`${sqlPostgres} RETURNING id`, params);
  return res.rows[0]?.id;
}

/**
 * Execute a SELECT query and return all matching rows.
 */
export async function selectRows(sql, params = []) {
  const res = await pgPool.query(sql, params);
  return res.rows;
}

/**
 * Execute an UPDATE or DELETE query and return affected row count.
 */
export async function executeQuery(sqlPostgres, _sqlSqlite, params = []) {
  const res = await pgPool.query(sqlPostgres, params);
  return res.rowCount ?? 0;
}

export async function closeDatabase() {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}

