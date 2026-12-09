import path from "node:path";
import { fileURLToPath } from "node:url";

import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// server/src/modules/infotech/config -> server
const serverRoot = path.resolve(__dirname, "..", "..", "..", "..");
const repoRoot = path.resolve(serverRoot, "..");

dotenv.config({ path: path.join(repoRoot, ".env.local") });
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(serverRoot, ".env"), override: true });

const pick = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
};

export const env = {
  nodeEnv: pick(process.env.NODE_ENV) || "development",
  port: Number(process.env.PORT || 5000),
  clientOrigin:
    [pick(process.env.INFOTECH_CLIENT_ORIGIN, process.env.CLIENT_ORIGIN), pick(process.env.CORS_ORIGINS)]
      .filter(Boolean)
      .join(',') || "http://localhost:3000",
  databaseUrl: pick(process.env.DATABASE_URL),
  databaseUrlUnpooled: pick(process.env.DATABASE_URL_UNPOOLED, process.env.DATABASE_URL),
  realtimeUrl: pick(process.env.NEON_REALTIME_URL),
  realtimeSecret: pick(process.env.NEON_REALTIME_SECRET),
  storage: {
    endpoint: pick(process.env.AWS_ENDPOINT_URL_S3),
    region: pick(process.env.AWS_REGION) || "us-east-2",
    accessKeyId: pick(process.env.AWS_ACCESS_KEY_ID),
    secretAccessKey: pick(process.env.AWS_SECRET_ACCESS_KEY),
    bucket: pick(process.env.NEON_STORAGE_BUCKET) || "uploads",
  },
  smtp: {
    host: pick(process.env.SMTP_HOST),
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE ?? "true") !== "false",
    user: pick(process.env.SMTP_USER),
    pass: pick(process.env.SMTP_PASS),
  },
  mailFrom:
    pick(process.env.INFOTECH_MAIL_FROM, process.env.MAIL_FROM) ||
    "Acticos Infotech LLP <no-reply@acticosinfotech.com>",
  ownerEmail:
    pick(process.env.INFOTECH_OWNER_EMAIL, process.env.OWNER_EMAIL) || "hello@acticosinfotech.com",
  admin: {
    email: pick(process.env.INFOTECH_ADMIN_EMAIL, process.env.ADMIN_EMAIL) || "admin@acticosinfotech.com",
    password: pick(process.env.INFOTECH_ADMIN_PASSWORD, process.env.ADMIN_PASSWORD) || "Acticos@2026",
    secret:
      pick(process.env.INFOTECH_ADMIN_SECRET, process.env.ADMIN_SECRET) || "acticos-admin-secret-key-2026",
  },
};

export function isSmtpConfigured() {
  const smtp = env.smtp;
  return Boolean(smtp.host && smtp.user && smtp.pass);
}

// Cloudflare Email Sending is not available on the Node host.
export function getEmailBinding() {
  return null;
}

export function setRuntimeBindings() {
  // Kept for backwards compatibility with the old Worker entrypoint.
}
