# Acticos — merged server + unified admin

This repository now contains two new top-level folders:

- **`server/`** — one Node/Express process that hosts the Infotech,
  International and Sports APIs, backed by one Neon Postgres database with one
  schema per project.
- **`admin/`** — one React/Vite console with a single sign-on across all three
  projects.

The original projects remain in place:

```text
infotech/          public site + original server/
international/     public site + original apps/api/
sports/            public site + original server/
server/            NEW merged API
admin/             NEW unified admin
```

## API namespaces

```text
/api/health                 aggregate health
/api/infotech/*             Infotech (Express, infotech schema)
/api/international/*        International (Hono, international schema)
/api/sports/*               Sports (Hono + Drizzle, sports schema)
/api/admin/auth/*           unified admin single sign-on
```

## Quick start

```bash
cd server
cp .env.example .env        # add the unified Neon DATABASE_URL
npm install
npm run migrate
npm run dev                 # http://localhost:8080

cd ../admin
npm install
npm run dev                 # http://localhost:5174
```

The default admin comes from `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` in
`server/.env`. Change the password after the first login.

## Status

- [x] Three backends merged into one Express host.
- [x] One Postgres database, schemas `infotech`, `sports`, `international`,
      `admin`; migrations applied and verified against a local Postgres.
- [x] International converted from D1/SQLite to Postgres (camelCase identifier
      quoting, JSON aggregates, booleans, conflict handling).
- [x] Sports Drizzle schema moved to `pgSchema("sports")`.
- [x] Unified admin SSO with per-project permissions; legacy tokens still
      accepted.
- [x] D1 import script validated on a synthetic dump (column order, booleans,
      JSON text).
- [x] Unified admin app builds and type-checks.
- [ ] Import the real D1 exports and the Sports Postgres dump (needs
      credentials).
- [ ] Point the three frontends at the namespaced API and deploy.
- [ ] Delete the original `infotech/server`, `international/apps/api` and
      `sports/server` folders after verification.

See `server/README.md` and `admin/README.md` for details.
