import './config/dotenv.js';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabase, connectDatabase } from './config/db.js';
import { seedDefaultsIfEmpty } from './config/seed.js';
import { verifySmtpConnection } from './config/mailer.js';

async function bootstrap() {
  await connectDatabase();
  await seedDefaultsIfEmpty();
  await verifySmtpConnection();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[Server] Acticos API listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n[Server] ${signal} received, shutting down...`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
