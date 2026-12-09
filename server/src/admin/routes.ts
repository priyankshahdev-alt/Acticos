import { Router } from "express";

import {
  authenticateAdmin,
  changeAdminPassword,
  createAdmin,
  findAdminByEmail,
  getAdminById,
  listAdmins,
  toPrincipal,
} from "./store.js";
import { requireAdmin, requireSuperAdmin, type AdminRequest } from "./middleware.js";
import { PROJECT_KEYS, signAdminToken, type ProjectKey } from "./tokens.js";

export const adminRoutes = Router();

const fail = (res: import("express").Response, status: number, message: string) =>
  res.status(status).json({ success: false, error: { message } });

adminRoutes.post("/auth/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? "").trim();
    const password = String(req.body?.password ?? "");
    if (!email || !password) return fail(res, 422, "Email and password are required.");

    const principal = await authenticateAdmin(email, password);
    if (!principal) return fail(res, 401, "Email or password is incorrect.");
    if (principal.projects.length === 0) return fail(res, 403, "This account has no project access.");

    const token = await signAdminToken(principal);
    res.json({ success: true, data: { token, admin: principal } });
  } catch (error) {
    next(error);
  }
});

adminRoutes.post("/auth/logout", (_req, res) => {
  res.json({ success: true, data: { loggedOut: true } });
});

adminRoutes.get("/auth/me", requireAdmin(), async (req: AdminRequest, res, next) => {
  try {
    const row = await getAdminById(req.admin!.id);
    if (!row || !row.is_active) return fail(res, 401, "Account unavailable.");
    res.json({ success: true, data: await toPrincipal(row) });
  } catch (error) {
    next(error);
  }
});

adminRoutes.post("/auth/change-password", requireAdmin(), async (req: AdminRequest, res, next) => {
  try {
    const currentPassword = String(req.body?.currentPassword ?? "");
    const newPassword = String(req.body?.newPassword ?? "");
    if (newPassword.length < 10) return fail(res, 422, "Use at least 10 characters.");

    const result = await changeAdminPassword(req.admin!.id, currentPassword, newPassword);
    if (result === "invalid") return fail(res, 401, "Current password is incorrect.");
    if (result === "same") return fail(res, 422, "Choose a different password.");
    res.json({ success: true, data: { updated: true } });
  } catch (error) {
    next(error);
  }
});

adminRoutes.get("/projects", requireAdmin(), (req: AdminRequest, res) => {
  res.json({ success: true, data: { projects: req.admin!.projects } });
});

adminRoutes.get("/admins", requireAdmin(), requireSuperAdmin(), async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listAdmins() });
  } catch (error) {
    next(error);
  }
});

adminRoutes.post("/admins", requireAdmin(), requireSuperAdmin(), async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const name = String(req.body?.name ?? "").trim();
    const password = String(req.body?.password ?? "");
    const role = String(req.body?.role ?? "ADMIN");
    const projects = Array.isArray(req.body?.projects)
      ? req.body.projects.filter((project: string): project is ProjectKey => PROJECT_KEYS.includes(project as ProjectKey))
      : [];

    if (!email || !password) return fail(res, 422, "Email and password are required.");
    if (password.length < 10) return fail(res, 422, "Use at least 10 characters.");
    if (projects.length === 0) return fail(res, 422, "Pick at least one project.");
    if (await findAdminByEmail(email)) return fail(res, 409, "An admin with that email already exists.");

    res.status(201).json({ success: true, data: await createAdmin({ email, name, password, role, projects }) });
  } catch (error) {
    next(error);
  }
});

adminRoutes.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", service: "acticos-admin-sso" } });
});
