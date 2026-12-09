-- One database, one schema per project. Shared tables never collide.
CREATE SCHEMA IF NOT EXISTS infotech;
CREATE SCHEMA IF NOT EXISTS sports;
CREATE SCHEMA IF NOT EXISTS international;
CREATE SCHEMA IF NOT EXISTS admin;

CREATE TABLE IF NOT EXISTS public.schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
