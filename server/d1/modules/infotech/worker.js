// Cloudflare Workers entrypoint for the Acticos API.
//
// Express runs on Workers through the `cloudflare:node` compatibility layer.
// D1 is injected through the DB binding and email goes through the EMAIL
// binding when it is configured (Cloudflare Email Sending).
import { env as cloudflareEnv } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
import { setRuntimeBindings } from './config/env.js';
import { ensureReady } from './bootstrap.js';
import { createApp } from './app.js';

setRuntimeBindings(cloudflareEnv);

// D1 schema creation and seeding run on the first request (Workers disallow
// asynchronous I/O in the global scope).
const app = createApp({ beforeReady: ensureReady });
app.listen(3000);

export default httpServerHandler({ port: 3000 });
