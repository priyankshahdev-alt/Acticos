import path from "node:path";
import { fileURLToPath } from "node:url";

import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(serverRoot, "..");

// Server-specific values win; the repo-level files are the Neon CLI fallback.
dotenv.config({ path: path.join(repoRoot, ".env.local") });
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(serverRoot, ".env"), override: true });

const str = (value: string | undefined, fallback = ""): string => (value ?? fallback).trim();
const num = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const bool = (value: string | undefined, fallback = false): boolean => {
  if (value === undefined) return fallback;
  return !/^(0|false|no|off)$/i.test(value.trim());
};

const legacyJwt = str(process.env.JWT_SECRET);
const legacyMailFrom = str(process.env.MAIL_FROM);

export const env = {
  nodeEnv: str(process.env.NODE_ENV, "development"),
  isProduction: str(process.env.NODE_ENV, "development") === "production",
  port: num(process.env.PORT, 8080),
  databaseUrl: str(process.env.DATABASE_URL),
  databaseUrlUnpooled: str(process.env.DATABASE_URL_UNPOOLED) || str(process.env.DATABASE_URL),

  // Every front end (three public sites + the admin app) must be listed here.
  corsOrigins: str(process.env.CORS_ORIGINS, "http://localhost:5173,http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  admin: {
    jwtSecret:
      str(process.env.ADMIN_JWT_SECRET) ||
      (legacyJwt ? `${legacyJwt}-admin` : "acticos-dev-admin-secret-change-me-32chars"),
    jwtExpiresIn: str(process.env.ADMIN_JWT_EXPIRES_IN, "8h"),
    seedEmail: str(process.env.ADMIN_SEED_EMAIL, "admin@acticos.local"),
    seedPassword: str(process.env.ADMIN_SEED_PASSWORD, "ChangeMe!Acticos2026"),
  },

  // Module kill switches. Set to false to keep the server running while
  // returning 503 for that namespace. Flip back to true and restart to
  // re-enable it.
  modules: {
    infotech: bool(process.env.ENABLE_INFOTECH, true),
    sports: bool(process.env.ENABLE_SPORTS, true),
    international: bool(process.env.ENABLE_INTERNATIONAL, true),
  },

  infotech: {
    adminEmail: str(process.env.INFOTECH_ADMIN_EMAIL) || str(process.env.ADMIN_EMAIL, "admin@acticosinfotech.com"),
    adminPassword: str(process.env.INFOTECH_ADMIN_PASSWORD) || str(process.env.ADMIN_PASSWORD, "Acticos@2026"),
    adminSecret: str(process.env.INFOTECH_ADMIN_SECRET) || str(process.env.ADMIN_SECRET, "acticos-admin-secret-key-2026"),
    mailFrom: str(process.env.INFOTECH_MAIL_FROM) || legacyMailFrom || "Acticos Infotech LLP <no-reply@acticosinfotech.com>",
    ownerEmail: str(process.env.INFOTECH_OWNER_EMAIL) || str(process.env.OWNER_EMAIL, "hello@acticosinfotech.com"),
    clientOrigin: str(process.env.INFOTECH_CLIENT_ORIGIN) || str(process.env.CLIENT_ORIGIN, "http://localhost:3000"),
  },

  sports: {
    jwtSecret: str(process.env.SPORTS_JWT_SECRET) || legacyJwt || "seven295-dev-secret-change-me",
    mailFrom: str(process.env.SPORTS_MAIL_FROM) || legacyMailFrom || "ACTICOS Sports and Events <hello@acticossportsandevents.com>",
    contactNotifyEmail: str(process.env.SPORTS_CONTACT_NOTIFY_EMAIL) || str(process.env.CONTACT_NOTIFY_EMAIL),
    resendApiKey: str(process.env.RESEND_API_KEY),
    brevoApiKey: str(process.env.BREVO_API_KEY),
    emailWebhookUrl: str(process.env.EMAIL_WEBHOOK_URL),
    autoSeed: bool(process.env.AUTO_SEED, true),
    neonRealtimeUrl: str(process.env.NEON_REALTIME_URL),
    neonRealtimeSecret: str(process.env.NEON_REALTIME_SECRET),
    neonRealtimeDatabase: str(process.env.NEON_REALTIME_DATABASE, "Sevan295"),
  },

  international: {
    jwtSecret: str(process.env.INTERNATIONAL_JWT_SECRET) || legacyJwt || "acticos-international-dev-secret-change-me",
    jwtExpiresIn: str(process.env.INTERNATIONAL_JWT_EXPIRES_IN, "8h"),
    corsOrigins: str(process.env.CORS_ORIGINS),
    publicSiteUrl: str(process.env.PUBLIC_SITE_URL, "https://acticosinternational.com"),
    r2PublicUrl: str(process.env.R2_PUBLIC_URL),
    turnstileSecretKey: str(process.env.TURNSTILE_SECRET_KEY),
    cloudinaryCloudName: str(process.env.CLOUDINARY_CLOUD_NAME),
    cloudinaryApiKey: str(process.env.CLOUDINARY_API_KEY),
    cloudinaryApiSecret: str(process.env.CLOUDINARY_API_SECRET),
    cloudinaryFolder: str(process.env.CLOUDINARY_FOLDER, "acticos"),
  },

  storage: {
    endpoint: str(process.env.AWS_ENDPOINT_URL_S3),
    region: str(process.env.AWS_REGION, "us-east-2"),
    accessKeyId: str(process.env.AWS_ACCESS_KEY_ID),
    secretAccessKey: str(process.env.AWS_SECRET_ACCESS_KEY),
    bucket: str(process.env.NEON_STORAGE_BUCKET, "uploads"),
    publicUrl: str(process.env.R2_PUBLIC_URL),
  },

  smtp: {
    host: str(process.env.SMTP_HOST),
    port: num(process.env.SMTP_PORT, 465),
    secure: bool(process.env.SMTP_SECURE, true),
    user: str(process.env.SMTP_USER),
    pass: str(process.env.SMTP_PASS),
  },
};

export type AppEnv = typeof env;

if (!env.databaseUrl) {
  console.warn("[env] DATABASE_URL is not set. The server cannot reach Postgres.");
}
