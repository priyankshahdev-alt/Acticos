import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

let runtimeBindings = null;

export function setRuntimeBindings(bindings) {
  runtimeBindings = bindings;
}

export function getRuntimeBindings() {
  return runtimeBindings;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');
const projectRoot = path.resolve(serverRoot, '..');

// Load the server's own env first, then the Neon-managed env at the repo root.
// dotenv never overwrites an existing value, so server/.env keeps precedence.
try {
  dotenv.config({ path: path.join(serverRoot, '.env') });
  dotenv.config({ path: path.join(projectRoot, '.env.local') });
  dotenv.config({ path: path.join(projectRoot, '.env') });
} catch {
  // Workers have no file system; runtime bindings are used instead.
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL?.trim() || '',
  realtimeUrl: process.env.NEON_REALTIME_URL?.trim() || '',
  realtimeSecret: process.env.NEON_REALTIME_SECRET?.trim() || '',
  storage: {
    endpoint: process.env.AWS_ENDPOINT_URL_S3?.trim() || '',
    region: process.env.AWS_REGION?.trim() || 'us-east-2',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID?.trim() || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY?.trim() || '',
    bucket: process.env.NEON_STORAGE_BUCKET?.trim() || 'uploads',
  },
  smtp: {
    host: process.env.SMTP_HOST?.trim() || '',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    user: process.env.SMTP_USER?.trim() || '',
    pass: process.env.SMTP_PASS?.trim() || '',
  },
  mailFrom:
    process.env.MAIL_FROM?.trim() ||
    'Acticos Infotech LLP <no-reply@acticosinfotech.com>',
  ownerEmail: process.env.OWNER_EMAIL?.trim() || 'sales@acticosinfotech.com',
  admin: {
    email: process.env.ADMIN_EMAIL?.trim() || 'admin@acticosinfotech.com',
    password: process.env.ADMIN_PASSWORD?.trim() || 'Acticos@2026',
    secret: process.env.ADMIN_SECRET?.trim() || 'acticos-admin-secret-key-2026',
  },
};

export function isSmtpConfigured() {
  const smtp = env.smtp;
  return Boolean(smtp.host && smtp.user && smtp.pass);
}

export function getEmailBinding() {
  return runtimeBindings?.EMAIL || null;
}
