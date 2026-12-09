import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const npm = isWindows ? 'npm.cmd' : 'npm';
const children = [];
let shuttingDown = false;

function stop(child) {
  if (child.exitCode !== null || child.killed) {
    return;
  }

  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } else {
    child.kill('SIGTERM');
  }
}

function shutdown(code = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  for (const child of children) {
    stop(child);
  }
  process.exit(code);
}

function run(name, args) {
  const child = spawn(
    isWindows ? process.env.ComSpec || 'cmd.exe' : npm,
    isWindows ? ['/d', '/s', '/c', npm, ...args] : args,
    {
      cwd: root,
      env: process.env,
      stdio: 'inherit',
    },
  );

  children.push(child);

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }
    const reason = signal ? `signal ${signal}` : `code ${code ?? 0}`;
    console.error(`[dev] ${name} stopped (${reason})`);
    shutdown(code ?? 0);
  });

  child.on('error', (error) => {
    console.error(`[dev] could not start ${name}: ${error.message}`);
    shutdown(1);
  });

  return child;
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

console.log('[dev] chemical app  -> http://localhost:5173/chemical/');
console.log('[dev] group client  -> http://localhost:3000/');
console.log('[dev] chemical site -> http://localhost:3000/chemical/');

run('chemical', ['run', 'dev:chemical']);
run('client', ['run', 'dev:client']);
