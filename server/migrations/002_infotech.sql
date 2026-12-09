-- Acticos Infotech submissions + CMS tables.
CREATE TABLE IF NOT EXISTS infotech.demo_bookings (
  id SERIAL PRIMARY KEY,
  focus_area TEXT NOT NULL,
  preferred_date TEXT,
  preferred_time TEXT,
  full_name TEXT NOT NULL,
  work_email TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  team_scope TEXT,
  notes TEXT,
  source TEXT DEFAULT 'book-a-demo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.contact_inquiries (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  service TEXT,
  message TEXT NOT NULL,
  source TEXT DEFAULT 'contact-page',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.career_applications (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  portfolio_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.team_members (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  bio TEXT NOT NULL,
  photo TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.services_verticals (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  index_label TEXT NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  metric_value TEXT,
  metric_label TEXT,
  cta_label TEXT,
  deliverables_json TEXT,
  image TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.seo_settings (
  id SERIAL PRIMARY KEY,
  page_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  og_title TEXT,
  og_description TEXT,
  keywords TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.site_images (
  id SERIAL PRIMARY KEY,
  slot_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.live_activity (
  id BIGSERIAL PRIMARY KEY,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infotech.cms_revision (
  id BIGSERIAL PRIMARY KEY,
  entity TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
