import cors from "cors";
import express from "express";

import { env } from "./env.js";
import { honoAdapter } from "./adapters/hono.js";
import { getPool, closePool } from "./db/pool.js";
import { runMigrations } from "./db/migrate.js";
import { createS3Bucket } from "./storage/s3.js";
import { app as internationalApp } from "./modules/international/app.js";

const corsOptions: cors.CorsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (
      env.corsOrigins.includes("*") ||
      env.corsOrigins.includes(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

function buildInternationalBindings(pool: ReturnType<typeof getPool>) {
  return {
    DB: pool,
    BUCKET: createS3Bucket(),
    JWT_SECRET: env.international.jwtSecret,
    JWT_EXPIRES_IN: env.international.jwtExpiresIn,
    CORS_ORIGINS: env.international.corsOrigins || env.corsOrigins.join(","),
    PUBLIC_SITE_URL: env.international.publicSiteUrl,
    R2_PUBLIC_URL: env.storage.publicUrl,
    TURNSTILE_SECRET_KEY: env.international.turnstileSecretKey,
    CLOUDINARY_CLOUD_NAME: env.international.cloudinaryCloudName,
    CLOUDINARY_API_KEY: env.international.cloudinaryApiKey,
    CLOUDINARY_API_SECRET: env.international.cloudinaryApiSecret,
    CLOUDINARY_FOLDER: env.international.cloudinaryFolder,
    ENVIRONMENT: env.nodeEnv,
  };
}

function disabledModule(label: string) {
  return (_req: express.Request, res: express.Response) => {
    res.status(503).json({
      success: false,
      error: {
        code: "MODULE_DISABLED",
        message: `${label} API is temporarily disabled.`,
      },
    });
  };
}

async function main() {
  const pool = getPool();

  await runMigrations(pool);

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", true);

  const raw = express.raw({ type: () => true, limit: "15mb" });

  app.get("/", (_req, res) => {
    res.json({
      success: true,
      service: "acticos-international-api",
      endpoints: {
        health: "/api/health",
        international: "/api/international",
      },
    });
  });

  app.get("/api/health", cors(corsOptions), async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({
        success: true,
        status: "ok",
        database: "up",
        services: [
          ...(env.modules.international ? ["international"] : []),
        ],
        modules: {
          international: env.modules.international ? "enabled" : "disabled",
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        success: false,
        status: "degraded",
        database: "down",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Hono sub-apps receive the raw body; they parse JSON/multipart themselves.
  if (env.modules.international) {
    const internationalBindings = buildInternationalBindings(pool);
    app.use(
      "/api/international",
      raw,
      honoAdapter(internationalApp, () => internationalBindings as unknown as Record<string, unknown>),
    );
  } else {
    app.use("/api/international", cors(corsOptions), disabledModule("International"));
  }

  app.use((req, res) => {
    res.status(404).json({ success: false, error: { message: `Route not found: ${req.method} ${req.path}` } });
  });

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("[api] unhandled error", error);
    if (res.headersSent) return;
    res.status(500).json({
      success: false,
      error: { message: error instanceof Error ? error.message : "Internal server error" },
    });
  });

  const server = app.listen(env.port, () => {
    console.log(`[api] Acticos International server listening on http://localhost:${env.port}`);
    console.log(`[api] database: ${env.databaseUrl ? "Neon Postgres" : "NOT CONFIGURED"}`);
    console.log(
      `[api] modules: international=${env.modules.international ? "enabled" : "disabled"}`,
    );
  });

  const shutdown = (signal: string) => {
    console.log(`\n[api] ${signal} received, shutting down`);
    server.close(() => {
      void closePool().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 5_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("[api] fatal startup error", error);
  process.exit(1);
});
