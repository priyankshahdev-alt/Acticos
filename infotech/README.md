# Acticos Infotech LLP — Website

Marketing website for Acticos Infotech LLP: AI-native CPaaS positioning, a live product UI, GSAP motion, and pages for About, Team, Certificates, Careers, Contact, Newsroom, the platform/service verticals, and legal content.

**Live:** https://acticosinfotech.com (also https://acticos-web.priyankshah-dev.workers.dev)
**API:** https://api.acticosinfotech.com (also https://acticos-api.priyankshah-dev.workers.dev)

## Stack

- React 19 + React Router 7
- Vite 6
- GSAP + ScrollTrigger via `@gsap/react`
- Plain CSS (design tokens in `client/src/styles.css`)
- Fonts: Inter Tight, Instrument Serif, JetBrains Mono

## Repository layout

```
client/           React + Vite front end (the deployed site)
  src/            components, pages, data, styles
  public/         logos, dashboard capture, favicons, fonts
  wrangler.jsonc  Cloudflare Workers static-assets config
server/           Express API (Cloudflare Workers + D1)
  src/worker.js   Workers entrypoint (Express via cloudflare:node)
  wrangler.jsonc  Workers + D1 + Email Sending config
```

## Run locally

```bash
cd client
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
cd client
npm run build      # production build to client/dist
npm run preview    # preview the build locally
```

## Neon backend (database, realtime, storage)

The API in `server/` runs on Neon Lakebase Postgres. Realtime and Object Storage are provisioned on the same branch from `neon.ts`.

### One-time setup

```bash
npm install --global neon@latest
neon init -y --project-id <project-id> --branch production --services postgres,object-storage,realtime
neon deploy --update-existing
```

`neon deploy` applies `neon.ts` (Realtime origins, `uploads` bucket) and writes `.env.local` at the repo root. The server loads `server/.env` first and then the root `.env.local`, so no secrets belong in source.

Server env: `DATABASE_URL`, `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`. The browser receives only `VITE_NEON_REALTIME_URL` from `client/.env.local`.

### What is wired

- `server/src/config/db.js` — pg pool, schema bootstrap, all CMS/submission tables plus `live_activity`
- `server/src/realtime.js` — seals the `live_activity` query with `NEON_REALTIME_SECRET`, plus the public `cms_revision` signal
- `GET /api/admin/realtime/live-activity` — returns the sealed query to an authenticated admin
- `GET /api/public/live/cms` — public sealed query for CMS revisions
- `client/src/components/LiveActivityFeed.tsx` — `useLiveQuery` subscription on Admin → Overview
- `client/src/cms/CmsProvider.tsx` — loads the public CMS, subscribes to `cms_revision`, and refreshes services, team, images, and SEO live after any admin edit
- `POST /api/admin/uploads` + `GET /api/media/*` — Neon Object Storage upload and serving; the admin image and team-photo pickers use it
- `GET /api/health` — reports `database`, `realtime`, and `objectStorage` status

### Verify

```bash
cd server
npm run smoke:realtime   # subscribes, inserts a contact, prints the row received live
npm run smoke:storage    # uploads a 1x1 PNG and downloads it back
npm run db:inspect       # tables and row counts
cd ../client && npm run build
```

The smoke tests need the API running (`cd server && npm run dev`).

## Deploy to Cloudflare

The site is deployed as a Cloudflare Worker with static assets (no server process needed). `client/wrangler.jsonc` points at `./dist`, uses `single-page-application` not-found handling so deep links such as `/team` or `/services/design-creative` resolve to `index.html`, and declares the custom domains. `client/worker.mjs` runs before the assets and 301-redirects `www.` and `http://` requests to `https://acticosinfotech.com`.

Manual deploy:

```bash
cd client
npx wrangler login   # once
npm run deploy       # build + wrangler deploy
```

Production URL: https://acticosinfotech.com
Worker URL: https://acticos-web.priyankshah-dev.workers.dev

### Automatic deploys from GitHub

`.github/workflows/deploy.yml` deploys the website and/or API on every push to `main`. It detects which folder changed and only deploys that Worker:

- `client/**` → builds and deploys `acticos-web` (the website)
- `server/**` → deploys `acticos-api` (the API)

Add these under **Settings → Secrets and variables → Actions**:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `CLOUDFLARE_API_TOKEN` | Custom token with Workers Scripts:Edit, D1:Edit, Email Sending:Edit, Workers Routes:Edit, DNS:Edit, Zone:Read, Account Settings:Read |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | `b20cebc87308d7ddf4f3738b1ae49482` |
| Variable | `CLOUDFLARE_DEPLOY_ENABLED` | optional — set to `false` to pause deploys |

If a secret is missing the workflow fails with a message naming it instead of silently skipping. Use the **Actions → Deploy to Cloudflare → Run workflow** button to deploy by hand.

## Custom domain

`acticosinfotech.com` is the live domain; it lives in the same Cloudflare account as the Worker and is declared in `client/wrangler.jsonc` as a custom domain (apex + `www`), so deploying recreates the DNS records automatically.

- Apex and `www` both point at the Worker; `worker.mjs` 301-redirects `www` and plain `http` to `https://acticosinfotech.com`.
- `client/index.html` and `src/pages/usePageMeta.js` keep `canonical` and `og:url` on that domain.
- Name servers for the zone are `piotr.ns.cloudflare.com` / `anastasia.ns.cloudflare.com` (set at the registrar).

## Backend API

The API is an Express app running on Cloudflare Workers with a D1 database.

- Production: https://api.acticosinfotech.com
- Worker URL: https://acticos-api.priyankshah-dev.workers.dev
- D1 binding: `DB` (`acticos-db`, id `be0f80bc-2fba-4863-bce7-6f26130bca41`)
- Tables are created and default team members seeded automatically on the first request.

Run locally with Node and SQLite (no Wrangler):

```bash
cd server
npm install
npm start
```

Deploy backend changes with one command:

```bash
cd server
npx wrangler deploy
```

Secrets are set once and kept by Cloudflare:

```bash
cd server
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SECRET
```

Email uses Cloudflare Email Sending. Onboard `acticosinfotech.com` once from
**Compute → Email Service → Email Sending → Onboard Domain**. Until then,
submissions are saved to D1 but confirmation emails are skipped
(`emailStatus.sent: false`).

## Notes

- Forms post to the API. Production builds read `VITE_API_URL` from `client/.env.production` (`https://api.acticosinfotech.com/api`).
- Logo artwork source: `client/src/assets/images/logo.jpeg`; transparent header/footer crops live in `client/public/assets/`.
- Motion respects `prefers-reduced-motion`; navigation is keyboard accessible.
