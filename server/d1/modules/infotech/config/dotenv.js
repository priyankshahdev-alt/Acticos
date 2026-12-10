// Node-only bootstrap. Imported by server.js before anything reads env.js.
// The Worker entrypoint never imports this file, so dotenv is not bundled
// into the Cloudflare deployment.
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(serverRoot, '.env') });
