-- ╔══════════════════════════════════════════════════════════╗
-- ║  DataLens — PostgreSQL Schema                           ║
-- ║  Run: psql -U postgres -d datalens -f schema.sql        ║
-- ╚══════════════════════════════════════════════════════════╝

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users (analysts)
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          VARCHAR(50) DEFAULT 'analyst',   -- analyst | admin | viewer
  avatar        VARCHAR(10),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  last_login    TIMESTAMPTZ
);

-- Reports (metadata only — actual data lives in Power BI)
CREATE TABLE reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(200) NOT NULL,
  type          VARCHAR(50),                       -- Sales | CRM | Marketing | Ops
  powerbi_report_id VARCHAR(100),                 -- Power BI report GUID
  owner_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- KPIs (optional: store custom KPIs per analyst/workspace)
CREATE TABLE kpis (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analyst_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  label         VARCHAR(100) NOT NULL,
  value         VARCHAR(50),
  delta         VARCHAR(20),
  is_positive   BOOLEAN DEFAULT TRUE,
  refreshed_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Activity log
CREATE TABLE activity_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  action        VARCHAR(200),                      -- "Viewed report X", "Exported PDF"
  report_id     UUID REFERENCES reports(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_reports_owner ON reports(owner_id);
CREATE INDEX idx_kpis_analyst ON kpis(analyst_id);
CREATE INDEX idx_activity_user ON activity_logs(user_id);
CREATE INDEX idx_activity_created ON activity_logs(created_at DESC);
