import express from "express";
import { env as cfEnv } from "cloudflare:workers";

import { honoAdapter } from "../adapters/hono.js";
import { createApp as createInfotechApp } from "../modules/infotech/app.js";
import { ensureReady } from "../modules/infotech/bootstrap.js";
import { app as internationalApp } from "../modules/international/app.js";

function internationalBindings() {
  return {
    DB: cfEnv.INTERNATIONAL_DB,
    BUCKET: cfEnv.BUCKET,
    JWT_SECRET: cfEnv.JWT_SECRET || "",
    JWT_EXPIRES_IN: cfEnv.JWT_EXPIRES_IN || "8h",
    TURNSTILE_SECRET_KEY: cfEnv.TURNSTILE_SECRET_KEY || "",
    CORS_ORIGINS: cfEnv.CORS_ORIGINS || "",
    PUBLIC_SITE_URL: cfEnv.PUBLIC_SITE_URL || "https://acticosinternational.com",
    R2_PUBLIC_URL: cfEnv.R2_PUBLIC_URL || "",
    CLOUDINARY_CLOUD_NAME: cfEnv.CLOUDINARY_CLOUD_NAME || "",
    CLOUDINARY_API_KEY: cfEnv.CLOUDINARY_API_KEY || "",
    CLOUDINARY_API_SECRET: cfEnv.CLOUDINARY_API_SECRET || "",
    CLOUDINARY_FOLDER: cfEnv.CLOUDINARY_FOLDER || "acticos",
  };
}

export function createHostApp() {
  const app = express();

  const infotech = createInfotechApp({ beforeReady: ensureReady });
  const international = honoAdapter(internationalApp, internationalBindings);
  const raw = express.raw({ type: () => true, limit: "15mb" });

  // Acticos Infotech (D1: acticos-db) — Express routes.
  app.use("/api/infotech", infotech);

  // Acticos International / chemical (D1: acticos-prod) — Hono routes.
  app.use("/api/international", raw, international);
  app.get("/sitemap.xml", international);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: { message: `Route not found: ${req.method} ${req.path}` },
    });
  });

  return app;
}
