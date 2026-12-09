# Acticos unified admin

One React/Vite console for Infotech, International and Sports. It signs in once
against the merged API's `/api/admin/auth/login` endpoint and then uses that
single token for every project the account can access.

## Run

```bash
npm install
npm run dev        # http://localhost:5174, proxies /api to localhost:8080
npm run build      # static build in dist/
npm run typecheck
```

## Environment

Copy `.env.example` to `.env` for production builds:

```bash
VITE_API_BASE=https://api.your-domain.com
```

In local development leave it empty; Vite proxies `/api` to the merged server on
port 8080.

## What is in the console

- **Infotech** — submissions overview, team, services, images, SEO, contact
  settings.
- **Sports** — dashboard, tournaments, teams, players, matches, news, events,
  registrations, fees, inquiries, media, users, audit log, footer settings.
- **International** — dashboard, products, categories, applications, solutions,
  blog, documents, quote/sample/technical/contact inbox.

List pages are resource-driven (`src/config/projects.ts`). Records can be
created, edited and deleted through a JSON editor, which keeps the console usable
without recreating every original form. The original admin screens can be moved
into this app later without changing the API layer.

## Deploy

The app is fully static. Deploy `dist/` to Vercel, Netlify, Cloudflare Pages or
any static host, and set `VITE_API_BASE` to the merged API origin. Add the
admin origin to the API's `CORS_ORIGINS`.
