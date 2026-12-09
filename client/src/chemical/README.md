# Acticos International (`client/src/chemical`)

The full International SPA, mounted by the Acticos Group client at `/chemical`.

## Run

From `client/`:

```bash
npm install
npm run dev
```

- Group site: http://localhost:3000
- International: http://localhost:3000/chemical/

`npm run dev` starts two Vite servers: the Group client on `:3000` and this app
on `:5173`. The Group server proxies `/chemical` (including websockets) to this
app, so source edits hot reload.

## Packages

There is **no separate `package.json` or `node_modules`** here. This app uses
the client root `package.json` and `client/node_modules`.

Its extra runtime packages (`gsap`, `react-router-dom`) and the Tailwind 3
alias (`tailwindcss3`) are installed at the client root. The scripts in
`client/scripts/` run the root Vite binary with this folder as the working
directory, so Tailwind and PostCSS resolve this app's config.

## Build

From `client/`:

```bash
npm run build
```

Output:

- `client/dist/` — Group site
- `client/dist/chemical/` — International app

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

The app calls `/api/international` by default. The Group dev server proxies it
to the merged API on `http://localhost:8080`.
