import { Hono } from 'hono';
import { securityHeaders, cors } from './middleware/cors.js';
import { parseBody } from './utils/body.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { onError, notFound } from './middleware/error.js';
import { ok, fail } from './utils/response.js';
import { getEnv } from './config/env.js';
import { sitemap } from './controllers/public.controller.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';

// Mounted by the merged Express host at /api/international, so every route
// here is relative to that mount point.
const app = new Hono();

app.use('*', securityHeaders);
app.use('/*', cors);
app.use('/*', parseBody);

app.get('/health', async (c) => {
  try {
    await getEnv(c).DB.prepare('SELECT 1').first();
    return ok(c, { status: 'ok' });
  } catch {
    return fail(c, 503, 'DB_DOWN', 'Database is unavailable');
  }
});

app.use('/*', apiLimiter);
app.get('/sitemap.xml', sitemap);
app.route('/admin', adminRoutes);
app.route('/', publicRoutes);

app.get('*', (c) => notFound(c));

app.notFound(notFound);
app.onError(onError);

export { app };
