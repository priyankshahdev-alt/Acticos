// Runs the International app (client/src/chemical) with the client's own
// node_modules and Vite install. The working directory is the app root so
// Tailwind 3, PostCSS and the Vite config resolve from there.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRoot = path.join(clientRoot, 'src/chemical');
const viteBin = path.join(clientRoot, 'node_modules/vite/bin/vite.js');
const args = process.argv.slice(2);

const child = spawn(process.execPath, [viteBin, ...args], {
  cwd: appRoot,
  env: process.env,
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal);
  });
}

child.on('exit', (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0));
});

child.on('error', (error) => {
  console.error(`[chemical] could not start Vite: ${error.message}`);
  process.exit(1);
});
