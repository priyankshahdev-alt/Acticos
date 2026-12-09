import { getPool } from "../db/pool.js";
import { env } from "../env.js";
import { hashPassword, verifyPassword } from "./password.js";
import type { AdminPrincipal, ProjectKey } from "./tokens.js";
import { PROJECT_KEYS } from "./tokens.js";

type AdminRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  password_hash: string;
  is_active: boolean;
};

export async function listProjectsForAdmin(id: string): Promise<ProjectKey[]> {
  const result = await getPool().query<{ project: string }>(
    "SELECT project FROM admin.admin_projects WHERE user_id = $1 ORDER BY project",
    [id],
  );
  return result.rows
    .map((row) => row.project)
    .filter((project): project is ProjectKey => PROJECT_KEYS.includes(project as ProjectKey));
}

export async function findAdminByEmail(email: string): Promise<AdminRow | null> {
  const result = await getPool().query<AdminRow>(
    "SELECT id, email, name, role, password_hash, is_active FROM admin.admin_users WHERE lower(email) = lower($1) LIMIT 1",
    [email.trim()],
  );
  return result.rows[0] ?? null;
}

export async function getAdminById(id: string): Promise<AdminRow | null> {
  const result = await getPool().query<AdminRow>(
    "SELECT id, email, name, role, password_hash, is_active FROM admin.admin_users WHERE id = $1 LIMIT 1",
    [id],
  );
  return result.rows[0] ?? null;
}

export async function toPrincipal(row: AdminRow): Promise<AdminPrincipal> {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    projects: await listProjectsForAdmin(row.id),
  };
}

export async function authenticateAdmin(email: string, password: string): Promise<AdminPrincipal | null> {
  const row = await findAdminByEmail(email);
  const valid = await verifyPassword(password, row?.password_hash);
  if (!row || !valid || !row.is_active) return null;

  await getPool().query("UPDATE admin.admin_users SET last_login_at = now() WHERE id = $1", [row.id]);
  return toPrincipal(row);
}

export async function changeAdminPassword(
  id: string,
  currentPassword: string,
  newPassword: string,
): Promise<"ok" | "invalid" | "same"> {
  const row = await getAdminById(id);
  if (!row || !(await verifyPassword(currentPassword, row.password_hash))) return "invalid";
  if (await verifyPassword(newPassword, row.password_hash)) return "same";

  await getPool().query("UPDATE admin.admin_users SET password_hash = $1 WHERE id = $2", [
    await hashPassword(newPassword),
    id,
  ]);
  return "ok";
}

export type NewAdminInput = {
  email: string;
  name: string;
  password: string;
  role?: string;
  projects: ProjectKey[];
};

export async function createAdmin(input: NewAdminInput): Promise<AdminPrincipal> {
  const id = globalThis.crypto.randomUUID();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO admin.admin_users (id, email, name, role, password_hash) VALUES ($1, lower($2), $3, $4, $5)",
      [id, input.email.trim(), input.name.trim() || input.email.trim(), input.role ?? "ADMIN", await hashPassword(input.password)],
    );
    for (const project of input.projects) {
      if (!PROJECT_KEYS.includes(project)) continue;
      await client.query(
        "INSERT INTO admin.admin_projects (user_id, project, role) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
        [id, project, input.role ?? "ADMIN"],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const row = await getAdminById(id);
  if (!row) throw new Error("Admin creation failed.");
  return toPrincipal(row);
}

export async function listAdmins(): Promise<AdminPrincipal[]> {
  const result = await getPool().query<AdminRow>(
    "SELECT id, email, name, role, password_hash, is_active FROM admin.admin_users ORDER BY email",
  );
  return Promise.all(result.rows.map((row) => toPrincipal(row)));
}

/**
 * Ensures the SSO table always has an operator account. Safe to call on every
 * boot: it only creates the account when the email is not present.
 */
export async function seedDefaultAdmin(): Promise<void> {
  const existing = await findAdminByEmail(env.admin.seedEmail);
  if (existing) return;

  await createAdmin({
    email: env.admin.seedEmail,
    name: "Acticos Admin",
    password: env.admin.seedPassword,
    role: "SUPER_ADMIN",
    projects: [...PROJECT_KEYS],
  });
  console.log(`[admin] Seeded unified admin ${env.admin.seedEmail}. Change the password after first login.`);
}
