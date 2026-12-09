-- Acticos International catalogue and enquiry tables.
CREATE TABLE IF NOT EXISTS international.users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'EDITOR' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'EDITOR')),
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "lastLoginAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  visual TEXT NOT NULL DEFAULT 'active',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.applications (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  "imageUrl" TEXT,
  "imagePublicId" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.solutions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  code TEXT UNIQUE,
  name TEXT NOT NULL,
  inci TEXT NOT NULL DEFAULT '',
  description TEXT,
  benefits TEXT NOT NULL DEFAULT '[]',
  functions TEXT NOT NULL DEFAULT '[]',
  "technicalInfo" TEXT,
  "imageUrl" TEXT,
  "imagePublicId" TEXT,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  "isSample" BOOLEAN NOT NULL DEFAULT FALSE,
  "categoryId" TEXT NOT NULL REFERENCES international.categories(id) ON DELETE RESTRICT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.product_applications (
  "productId" TEXT NOT NULL REFERENCES international.products(id) ON DELETE CASCADE,
  "applicationId" TEXT NOT NULL REFERENCES international.applications(id) ON DELETE CASCADE,
  PRIMARY KEY ("productId", "applicationId")
);

CREATE TABLE IF NOT EXISTS international.product_solutions (
  "productId" TEXT NOT NULL REFERENCES international.products(id) ON DELETE CASCADE,
  "solutionId" TEXT NOT NULL REFERENCES international.solutions(id) ON DELETE CASCADE,
  PRIMARY KEY ("productId", "solutionId")
);

CREATE TABLE IF NOT EXISTS international.documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'OTHER' CHECK (type IN ('TDS', 'SDS', 'CATALOGUE', 'APPLICATION_NOTE', 'FORMULATION_GUIDE', 'OTHER')),
  "fileKey" TEXT NOT NULL,
  "fileUrl" TEXT,
  "productId" TEXT REFERENCES international.products(id) ON DELETE SET NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.blog (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  "publishedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.quote_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT NOT NULL,
  product TEXT NOT NULL,
  quantity TEXT NOT NULL,
  application TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'CLOSED')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.sample_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  product TEXT NOT NULL,
  application TEXT,
  quantity TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'CLOSED')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.technical_enquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  product TEXT,
  application TEXT,
  "formulationRequirement" TEXT,
  question TEXT NOT NULL,
  "attachmentKey" TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'CLOSED')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS international.contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  message TEXT NOT NULL,
  "isRead" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_intl_products_category ON international.products("categoryId");
CREATE INDEX IF NOT EXISTS idx_intl_products_status ON international.products(status);
CREATE INDEX IF NOT EXISTS idx_intl_products_slug ON international.products(slug);
CREATE INDEX IF NOT EXISTS idx_intl_documents_product ON international.documents("productId");
CREATE INDEX IF NOT EXISTS idx_intl_product_applications_application ON international.product_applications("applicationId");
CREATE INDEX IF NOT EXISTS idx_intl_product_solutions_solution ON international.product_solutions("solutionId");
CREATE INDEX IF NOT EXISTS idx_intl_quote_created ON international.quote_requests("createdAt");
CREATE INDEX IF NOT EXISTS idx_intl_sample_created ON international.sample_requests("createdAt");
CREATE INDEX IF NOT EXISTS idx_intl_technical_created ON international.technical_enquiries("createdAt");
CREATE INDEX IF NOT EXISTS idx_intl_contact_created ON international.contact_messages("createdAt");
