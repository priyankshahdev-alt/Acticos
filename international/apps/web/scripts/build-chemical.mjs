// Builds the Acticos International SPA for the Acticos Group client site.
// Output goes to client/src/chemical so the Group dev server serves it at
// /chemical/ and `vite build` copies it into client/dist/chemical.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(webRoot, '../../..');
const outDir = path.resolve(repoRoot, 'client/src/chemical');
const watch = process.argv.includes('--watch');

fs.rmSync(outDir, { recursive: true, force: true });

console.log(`[chemical] building Acticos International into ${outDir}`);

const buildConfig = {
  outDir,
  emptyOutDir: true,
  sourcemap: false,
};

if (watch) {
  buildConfig.watch = {};
}

await build({
  root: webRoot,
  configFile: path.join(webRoot, 'vite.config.js'),
  base: '/chemical/',
  build: buildConfig,
});

if (watch) {
  console.log('[chemical] watching for changes...');
} else {
  console.log('[chemical] done');
}
