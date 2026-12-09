import { eq } from "drizzle-orm";
import type { MiddlewareHandler } from "hono";

import { verifyAdminToken } from "../../../admin/tokens.js";
import { createDb } from "../db/client.js";
import { users } from "../db/schema.js";
import { verifyToken } from "../lib/jwt.js";
import type { AppEnv } from "../types.js";

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return c.json({ success: false, error: { message: "Authentication required" } }, 401);
  }

  const token = header.slice("Bearer ".length);
  const db = createDb(c.env.DB);

  // 1) The merged admin console's single sign-on token.
  const principal = await verifyAdminToken(token);
  if (principal) {
    if (!principal.projects.includes("sports")) {
      return c.json({ success: false, error: { message: "No access to the sports console" } }, 403);
    }
    const account = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, principal.email))
      .limit(1)
      .then((rows) => rows[0]);
    c.set("user", {
      id: account?.id ?? "",
      email: principal.email,
      name: principal.name,
      // A unified admin has full sports admin rights.
      roles: ["super_admin"],
    });
    return next();
  }

  // 2) The original sports JWT.
  try {
    const user = await verifyToken(c.env.JWT_SECRET, token);
    const account = await db
      .select({ isActive: users.isActive })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1)
      .then((rows) => rows[0]);
    if (!account || !account.isActive) {
      return c.json({ success: false, error: { message: "Account is inactive or unavailable" } }, 401);
    }
    c.set("user", user);
  } catch {
    return c.json({ success: false, error: { message: "Invalid or expired token" } }, 401);
  }

  return next();
};

export function requireRoles(...allowed: string[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, error: { message: "Authentication required" } }, 401);
    }

    if (!user.roles.some((role) => allowed.includes(role))) {
      return c.json({ success: false, error: { message: "You do not have permission for this action" } }, 403);
    }

    await next();
  };
}

export const ADMIN_ROLES = ["super_admin", "tournament_admin"] as const;
