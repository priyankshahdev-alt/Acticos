-- One database, one schema per project. Shared tables never collide.
CREATE SCHEMA IF NOT EXISTS international;

CREATE TABLE IF NOT EXISTS public.schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
