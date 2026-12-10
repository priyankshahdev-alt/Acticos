# Acticos merged API

One Node/Express server that hosts the three existing APIs in one process and
one Neon Postgres database.

| Mount | Original project | Database schema |
|---|---|---|
| `/api/infotech` | `infotech/server` | `infotech` |
| `/api/international` | `international/apps/api` | `international` |
| `/api/sports` | `sports/server` | `sports` |
| `/api/admin` | new unified admin SSO | `admin` |
| `/api/health` | aggregate health | — |

The three original APIs keep their own paths underneath the namespace. For
example `GET /api/sports/health`, `GET /api/sports/tournaments`,
`GET /api/international/products`, `GET /api/infotech/public/cms`.

## Layout

```text
server/
  src/
    index.ts                  Express host + startup
    env.ts                    all environment variables
    adapters/hono.ts          mounts the two Hono apps inside Express
    db/pool.ts                unified Postgres pool
    db/migrate.ts             migration runner
    admin/                    unified admin SSO (login, JWT, middleware)
    modules/infotech/         copied Infotech Express app
    modules/international/    copied International Hono app (D1 -> Postgres)
    modules/sports/           copied Sports Hono app (Drizzle -> sports schema)
  migrations/                 ordered SQL migrations
  scripts/                    migrate, seed-admin, import-d1
```

## Environment

```bash
cp .env.example .env
```

Required:

- `DATABASE_URL` — pooled Neon URL for runtime.
- `DATABASE_URL_UNPOOLED` — direct Neon URL used by migrations and imports.
- `ADMIN_JWT_SECRET` — at least 32 random characters.
- `SPORTS_JWT_SECRET`, `INTERNATIONAL_JWT_SECRET`, `INFOTECH_ADMIN_SECRET`.
- `CORS_ORIGINS` — the three public sites plus the admin app.
- `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` — first unified admin.

Optional: SMTP, Resend/Brevo, S3/Neon Object Storage, Cloudinary, Turnstile,
Neon Realtime.

## Temporarily disabling a module

Use the module switches in `server/.env`:

```env
ENABLE_INFOTECH=false
ENABLE_SPORTS=false
ENABLE_INTERNATIONAL=true
```

A disabled namespace returns HTTP `503` with code `MODULE_DISABLED`; the rest of
the server keeps running. Flip the flag back to `true` and restart. The current
state is also reported by `GET /api/health` under `modules`.

## Run

```bash
npm install
npm run migrate
npm run dev          # http://localhost:8080
npm start            # production (tsx runtime)
npm run smoke        # after deploy: node scripts/smoke.mjs <api-origin>
npm run typecheck
```

On startup the server also runs pending migrations, seeds the unified admin if
missing, seeds Infotech team members when empty, and seeds Sports base data
when `AUTO_SEED=true`.

## Database

One database, four schemas:

- `infotech` — 10 tables (submissions, team, services, SEO, images, settings).
- `sports` — 28 tables (users, roles, tournaments, teams, players, matches, …).
- `international` — 13 tables (products, categories, documents, enquiries, …).
- `admin` — `admin_users`, `admin_projects`, `admin_audit`.

Migrations are tracked in `public.schema_migrations`. Add new files as
`006_*.sql`, `007_*.sql`, etc. Do not edit an already-applied file.

## Data migration

### Sports (Neon Postgres -> unified DB)

```bash
pg_dump --data-only --no-owner --no-privileges \
  --schema=public "$SPORTS_DATABASE_URL_UNPOOLED" > sports-data.sql

psql "$DATABASE_URL_UNPOOLED" \
  -c "SET search_path TO sports, public" \
  -f sports-data.sql
```

### Infotech and International (Cloudflare D1)

```bash
# From the original project folders
npx wrangler d1 export acticos-db --remote --output=infotech-d1.sql
npx wrangler d1 export acticos-prod --remote \
  --config international/apps/api/wrangler.jsonc \
  --output=international-d1.sql

# Import into the unified database
node --import tsx scripts/import-d1.mjs --file infotech-d1.sql --schema infotech
node --import tsx scripts/import-d1.mjs --file international-d1.sql --schema international
```

The importer reads the dump's own `CREATE TABLE` definitions so column order is
preserved even when `INSERT` statements have no column list. It converts
SQLite `0`/`1` booleans, keeps JSON text as text, and uses
`ON CONFLICT DO NOTHING`. Add `--dry-run` to count rows without writing.

### Admin accounts

The Sports and International backends both use the same PBKDF2 hash format, so
existing admin password hashes can be copied into `admin.admin_users` without a
reset. Same-email admins across projects become one account with multiple
project permissions.

```bash
# Ensure the default admin exists
npm run seed:admin

# Create or reset a specific admin
node --import tsx scripts/seed-admin.mjs \
  --email you@example.com --password 'a-long-password' \
  --name "Your Name" --projects infotech,sports,international \
  --role SUPER_ADMIN
```

## Unified admin SSO

- `POST /api/admin/auth/login`
- `GET /api/admin/auth/me`
- `POST /api/admin/auth/change-password`
- `GET /api/admin/admins` / `POST /api/admin/admins`

The SSO token is accepted by each module's admin middleware in addition to the
module's legacy token, so the old clients keep working during cutover.

## Deploy (Render / Fly)

`Dockerfile` and `render.yaml` are included. Set the environment variables,
run `node --import tsx scripts/migrate.mjs` as a release/pre-deploy command, and
use `/api/health` as the health check.

For Fly.io, build the Docker image and set the same secrets with `fly secrets
set`. Use the direct Neon connection string so the `search_path` startup
parameter is honoured.

## Removing the original server folders

Only do this after the data export/import and a successful smoke test. The
original D1 database IDs and helper scripts are preserved in `reference/`.

1. `server/.env` is filled in and `npm run migrate` + `npm run smoke` pass.
2. The D1 exports have been imported.
3. Update the workspace scripts:
   - `sports/package.json` — remove `--prefix server` entries.
   - `international/package.json` — remove `apps/api` from `workspaces` and the
     API scripts.
4. Delete `infotech/server`, `international/apps/api`, `sports/server`.
5. Delete `server/reference/` once the D1 export is no longer needed.
