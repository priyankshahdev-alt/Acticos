import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  // Served inside the Acticos Group client site at /chemical.
  base: process.env.VITE_BASE_PATH || '/chemical/',
  // Separate optimizer cache from the Group client (both share node_modules).
  cacheDir: path.resolve(import.meta.dirname, '../../node_modules/.vite-chemical'),
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: ['../..'] },
    proxy: { '/api': 'http://localhost:8080' },
  },
  build: {
    // The Group client build serves this from dist/chemical.
    outDir: path.resolve(import.meta.dirname, '../../dist/chemical'),
    emptyOutDir: true,
    sourcemap: false,
  },
});
