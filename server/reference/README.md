# Preserved originals

These files were copied out of the three original server folders before the
merged server replaced them. They are kept so the data migration can still use
the Cloudflare D1 database IDs and the original helper scripts.

- `infotech-wrangler.jsonc` — D1 binding and ID for `acticos-db`.
- `international-wrangler.jsonc` — D1 binding and ID for `acticos-prod`.
- `sports-drizzle.config.ts` — the original Drizzle config for the Sports schema.
- `infotech-scripts/` — the original DB/realtime/storage smoke tests.
- `international-scripts/` — the original D1 admin/catalogue seed scripts.
- `international-prisma-schema.prisma` / `international-prisma-seed.js` — the
  dormant Postgres/Prisma path from International.

Once the D1 export is complete and the new `server/` is live, this folder can be
deleted too.
