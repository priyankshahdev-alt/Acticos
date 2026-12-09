/**
 * Create or reset a unified admin account.
 *
 * Usage:
 *   node --import tsx scripts/seed-admin.mjs
 *   node --import tsx scripts/seed-admin.mjs --email you@example.com --password '...' \
 *     --name "Your Name" --projects infotech,sports,international --role SUPER_ADMIN
 */
import { closePool, getPool } from "../src/db/pool.ts";
import { createAdmin, findAdminByEmail, seedDefaultAdmin } from "../src/admin/store.ts";
import { hashPassword } from "../src/admin/password.ts";

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const email = arg("email");
const password = arg("password");
const name = arg("name", "Acticos Admin");
const role = arg("role", "SUPER_ADMIN");
const projects = arg("projects", "infotech,international,sports")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

try {
  await getPool().query("SELECT 1");

  if (!email || !password) {
    await seedDefaultAdmin();
    console.log("[seed-admin] default admin ensured from ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD");
  } else if (await findAdminByEmail(email)) {
    await getPool().query(
      "UPDATE admin.admin_users SET password_hash = $1, name = $2, role = $3, is_active = TRUE WHERE lower(email) = lower($4)",
      [await hashPassword(password), name, role, email],
    );
    await getPool().query("DELETE FROM admin.admin_projects WHERE user_id = (SELECT id FROM admin.admin_users WHERE lower(email) = lower($1))", [email]);
    for (const project of projects) {
      await getPool().query(
        "INSERT INTO admin.admin_projects (user_id, project, role) SELECT id, $1, $2 FROM admin.admin_users WHERE lower(email) = lower($3) ON CONFLICT DO NOTHING",
        [project, role, email],
      );
    }
    console.log(`[seed-admin] reset password and projects for ${email}`);
  } else {
    const admin = await createAdmin({ email, name, password, role, projects });
    console.log(`[seed-admin] created ${admin.email} for ${admin.projects.join(", ")}`);
  }
} finally {
  await closePool();
}
