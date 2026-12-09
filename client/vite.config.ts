import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import type {Connect} from 'vite';

const CHEMICAL_BASE = '/chemical';

function isFile(filePath: string): boolean {
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
}

// The International app is a second HTML entry in this same Vite project.
// In dev, rewrite /chemical/* routes to /chemical/index.html so Vite serves
// (and transforms) the HTML entry with HMR. Real files are left to Vite.
function chemicalDevFallback(): Connect.NextHandleFunction {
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
    const root = import.meta.dirname;

    if (
      isFile(path.join(root, 'chemical', relative)) ||
      isFile(path.join(root, 'public', 'chemical', relative))
    ) {
      next();
      return;
    }

    req.url = `${CHEMICAL_BASE}/index.html`;
    next();
  };
}

// `vite preview` serves the built dist. Real files are served by Vite; all
// other /chemical/* routes fall back to the built chemical index.html.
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

    if (inside && isFile(candidate)) {
      next();
      return;
    }

    const indexFile = path.join(rootDir, 'index.html');
    if (!isFile(indexFile)) {
      next();
      return;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(indexFile).pipe(res);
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
          server.middlewares.use(chemicalDevFallback());
        },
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
        '@chemical': path.resolve(import.meta.dirname, 'src/chemical/src'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, 'index.html'),
          chemical: path.resolve(import.meta.dirname, 'chemical/index.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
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
