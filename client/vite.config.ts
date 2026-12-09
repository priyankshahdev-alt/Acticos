import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import type {Connect} from 'vite';

const CHEMICAL_BASE = '/chemical';
const CHEMICAL_DEV_SERVER = 'http://localhost:5173';

// `vite preview` does not run the chemical dev server, so serve the built
// chemical app and fall back to its index.html for client-side routes.
function chemicalPreviewFallback(): Connect.NextHandleFunction {
  return (req, res, next) => {
    const url = (req.url || '').split('?')[0];

    if (url === CHEMICAL_BASE) {
      res.statusCode = 302;
      res.setHeader('Location', `${CHEMICAL_BASE}/`);
      res.end();
      return;
    }

    if (!url.startsWith(`${CHEMICAL_BASE}/`)) {
      next();
      return;
    }

    const rootDir = path.resolve(import.meta.dirname, 'dist/chemical');
    const relative = decodeURIComponent(url.slice(CHEMICAL_BASE.length + 1));
    const candidate = path.resolve(rootDir, relative);
    const inside =
      candidate === rootDir || candidate.startsWith(`${rootDir}${path.sep}`);

    if (inside && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      next();
      return;
    }

    const indexFile = path.join(rootDir, 'index.html');
    if (!fs.existsSync(indexFile)) {
      next();
      return;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(indexFile).pipe(res);
  };
}

export default defineConfig(() => {
  return {
    // Keep the Group client optimizer cache separate from the chemical app.
    cacheDir: path.resolve(import.meta.dirname, 'node_modules/.vite-client'),
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'chemical-preview-fallback',
        configurePreviewServer(server) {
          server.middlewares.use(chemicalPreviewFallback());
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        // International app source lives in src/chemical and runs on :5173.
        '/chemical': {
          target: CHEMICAL_DEV_SERVER,
          changeOrigin: true,
          ws: true,
        },
        // The International app calls /api/international.
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  };
});
