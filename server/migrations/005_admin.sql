-- Unified admin single sign-on.
CREATE TABLE IF NOT EXISTS admin.admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'VIEWER')),
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS admin.admin_projects (
  user_id TEXT NOT NULL REFERENCES admin.admin_users(id) ON DELETE CASCADE,
  project TEXT NOT NULL CHECK (project IN ('infotech', 'international', 'sports')),
  role TEXT NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'VIEWER')),
  PRIMARY KEY (user_id, project)
);

CREATE TABLE IF NOT EXISTS admin.admin_audit (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT REFERENCES admin.admin_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
