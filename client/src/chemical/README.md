# Acticos International (`client/src/chemical`)

The full International SPA, served by the Acticos Group client at `/chemical`.

This is **not a separate project**. It is a second HTML entry inside the same
client Vite project (`client/chemical/index.html`) and uses the client root
`package.json` / `node_modules`. One install, one Vite server, one build.

## Run

From `client/`:

```bash
npm install
npm run dev
```

- Group site: http://localhost:3000
- International: http://localhost:3000/chemical/

The single Vite server serves both entries and HMR works for this app too.

## Packages

There is no separate `package.json` or `node_modules` here.

Everything is installed at the client root: React, Vite, `motion`, `gsap`,
`react-router-dom`, and Tailwind CSS 4. This app uses the same Tailwind 4
pipeline as the Group site; its colors/fonts/shadows are defined in
`src/index.css` under `@theme`.

Chemical source imports use the `@chemical/` alias (for example
`@chemical/components/Button`), configured in `client/vite.config.ts`.

## Layout

```text
client/
  chemical/index.html          entry for /chemical
  public/chemical/             logos, images, videos served at /chemical/*
  src/chemical/src/            app source
  src/chemical/data/           catalogue source + seed SQL
  src/chemical/docs/           architecture notes
```

## Build

From `client/`:

```bash
npm run build
```

One Vite build produces:

- `client/dist/index.html` — Group site
- `client/dist/chemical/index.html` — International app
- `client/dist/assets/` — shared hashed JS/CSS

## Data

`data/products.json` is the catalogue source. `data/products.sql` seeds the
`international` Postgres schema used by the merged API:

```bash
cd server
node --import tsx scripts/import-d1.mjs \
  --file ../client/src/chemical/data/products.sql \
  --schema international
```

## API

The app calls `/api/international` by default. The client Vite dev server
proxies it to the merged API on `http://localhost:8080`.
