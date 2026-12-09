import type { NextFunction, Request, Response } from "express";

import { bearerToken, principalHasProject, verifyAdminToken, type AdminPrincipal, type ProjectKey } from "./tokens.js";

export type AdminRequest = Request & { admin?: AdminPrincipal };

export async function tryUnifiedAdmin(token: string | null | undefined): Promise<AdminPrincipal | null> {
  if (!token) return null;
  return verifyAdminToken(token);
}

export function requireAdmin(project?: ProjectKey) {
  return async (req: AdminRequest, res: Response, next: NextFunction) => {
    const token = bearerToken(req.headers.authorization);
    const principal = await tryUnifiedAdmin(token);
    if (!principal) {
      return res.status(401).json({ success: false, error: { message: "Sign in to the admin console." } });
    }
    if (project && !principalHasProject(principal, project)) {
      return res.status(403).json({ success: false, error: { message: `No access to ${project}.` } });
    }
    req.admin = principal;
    next();
  };
}

export function requireSuperAdmin() {
  return (req: AdminRequest, res: Response, next: NextFunction) => {
    if (!req.admin || req.admin.role !== "SUPER_ADMIN") {
      return res.status(403).json({ success: false, error: { message: "Super admin access required." } });
    }
    next();
  };
}
