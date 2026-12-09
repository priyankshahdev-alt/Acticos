import { env } from '../src/config/env.js';
import pg from 'pg';

const url = env.databaseUrl.replace('channel_binding=require', '');
const pool = new pg.Pool({ connectionString: url.replace('sslmode=require', 'sslmode=verify-full') });

const tables = await pool.query(
  "select table_name from information_schema.tables where table_schema='public' order by table_name"
);
console.log('tables:', tables.rows.map((r) => r.table_name).join(', '));

for (const table of ['team_members', 'services_verticals', 'seo_settings', 'site_images', 'demo_bookings', 'contact_inquiries', 'career_applications', 'live_activity']) {
  const res = await pool.query(`select count(*)::int as n from ${table}`);
  console.log(`${table}: ${res.rows[0].n}`);
}

await pool.end();
