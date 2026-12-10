import { connectDatabase } from './config/db.js';
import { seedDefaultsIfEmpty } from './config/seed.js';

let readyPromise = null;

/**
 * Lazily initializes the database on the first request. Cloudflare Workers
 * disallow I/O in the global scope, so D1 schema creation and seeding must
 * happen inside a handler.
 */
export function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDatabase();
      await seedDefaultsIfEmpty();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}
