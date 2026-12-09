import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { adminStatsRoutes } from "./routes/admin-stats.js";
import { auditRoutes } from "./routes/audit.js";
import { authRoutes } from "./routes/auth.js";
import { chatRoutes } from "./routes/chat.js";
import { contactRoutes } from "./routes/contact.js";
import { eventRoutes } from "./routes/events.js";
import { feeRoutes } from "./routes/fees.js";
import { leagueRoutes } from "./routes/leagues.js";
import { matchRoutes } from "./routes/matches.js";
import { mediaRoutes } from "./routes/media.js";
import { newsRoutes } from "./routes/news.js";
import { playerRoutes } from "./routes/players.js";
import { profileRoutes } from "./routes/profile.js";
import { realtimeRoutes } from "./routes/realtime.js";
import { settingsRoutes } from "./routes/settings.js";
import { standingsRoutes } from "./routes/standings.js";
import { teamRoutes } from "./routes/teams.js";
import { tournamentRoutes } from "./routes/tournaments.js";
import { userRoutes } from "./routes/users.js";
import { venueRoutes } from "./routes/venues.js";
import { verifyRoutes } from "./routes/verify.js";
import type { AppEnv } from "./types.js";

const app = new Hono<AppEnv>();

app.use("*", logger());
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const path = c.req.path;
  if (
    path.startsWith("/auth") ||
    path.startsWith("/users") ||
    path.startsWith("/profile") ||
    path.startsWith("/audit-logs") ||
    path.startsWith("/contact") ||
    path.startsWith("/admin")
  ) {
    c.header("Cache-Control", "no-store");
  }
});
app.use(
  "*",
  cors({
    // Reflect any origin so every frontend domain can call the API.
    // Replace this with an allowlist if the API should be origin-restricted.
    origin: (origin) => origin ?? "*",
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  }),
);

app.get("/health", (c) =>
  c.json({
    success: true,
    data: {
      status: "ok",
      service: "seven295sports-api",
      time: new Date().toISOString(),
    },
  }),
);

app.route("/auth", authRoutes);
app.route("/chat", chatRoutes);
app.route("/tournaments", tournamentRoutes);
app.route("/leagues", leagueRoutes);
app.route("/teams", teamRoutes);
app.route("/players", playerRoutes);
app.route("/profile", profileRoutes);
app.route("/venues", venueRoutes);
app.route("/matches", matchRoutes);
app.route("/news", newsRoutes);
app.route("/events", eventRoutes);
app.route("/media", mediaRoutes);
app.route("/settings", settingsRoutes);
app.route("/fees", feeRoutes);
app.route("/contact", contactRoutes);
app.route("/admin/stats", adminStatsRoutes);
app.route("/realtime", realtimeRoutes);
app.route("/standings", standingsRoutes);
app.route("/users", userRoutes);
app.route("/verify", verifyRoutes);
app.route("/audit-logs", auditRoutes);

app.notFound((c) => c.json({ success: false, error: { message: "Route not found" } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ success: false, error: { message: "Internal server error" } }, 500);
});

export { app as apiApp };

