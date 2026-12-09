import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import type {Connect} from 'vite';

const CHEMICAL_BASE = '/chemical';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

function sendFile(res: Parameters<Connect.NextHandleFunction>[1], filePath: string): void {
  res.setHeader(
    'Content-Type',
    MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
  );
  fs.createReadStream(filePath).pipe(res);
}

// Serve the pre-built International SPA for /chemical and all its client-side
// routes. Without this, Vite's SPA fallback would return the Group site's
// index.html and a refresh on /chemical/products would lose the app.
function chemicalSpaFallback(rootDir: string): Connect.NextHandleFunction {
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

    const relative = decodeURIComponent(url.slice(CHEMICAL_BASE.length + 1));
    const candidate = path.resolve(rootDir, relative);
    const inside =
      candidate === rootDir || candidate.startsWith(`${rootDir}${path.sep}`);

    if (!inside) {
      next();
      return;
    }

    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      sendFile(res, candidate);
      return;
    }

    const indexFile = path.join(rootDir, 'index.html');
    if (!fs.existsSync(indexFile)) {
      next();
      return;
    }

    sendFile(res, indexFile);
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'chemical-spa-fallback',
        configureServer(server) {
          server.middlewares.use(
            chemicalSpaFallback(path.resolve(import.meta.dirname, 'src/chemical')),
          );
        },
        configurePreviewServer(server) {
          server.middlewares.use(
            chemicalSpaFallback(path.resolve(import.meta.dirname, 'dist/chemical')),
          );
        },
      },
      // Copies the pre-built International app into the production bundle.
      {
        name: 'copy-chemical-build',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const chemicalDir = path.resolve(import.meta.dirname, 'src/chemical');
          if (fs.existsSync(distDir) && fs.existsSync(chemicalDir)) {
            fs.cpSync(chemicalDir, path.resolve(distDir, 'chemical'), {
              recursive: true,
              force: true,
            });
          }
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
      // The International app mounted at /chemical calls /api/international.
      proxy: {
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
