-- ============================================================================
-- ClaimShield / Health Claims Risk System — PostgreSQL 16 Production Schema
-- Compatible with Amazon RDS PostgreSQL, Supabase, and local PostgreSQL
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'policyholder'
    CHECK (role IN ('policyholder', 'adjuster', 'investigator', 'admin')),
  policy_number VARCHAR(64),
  phone VARCHAR(40),
  department VARCHAR(120),
  status VARCHAR(24) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS providers (
  id BIGSERIAL PRIMARY KEY,
  provider_code VARCHAR(32) NOT NULL UNIQUE,
  hospital_id VARCHAR(32),
  name VARCHAR(200) NOT NULL,
  provider_type VARCHAR(64) NOT NULL,
  specialty VARCHAR(80) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(16),
  network_status VARCHAR(24) NOT NULL CHECK (network_status IN ('In-Network', 'Out-of-Network')),
  risk_tier VARCHAR(16) NOT NULL CHECK (risk_tier IN ('Low', 'Medium', 'High')),
  total_dataset_claims INTEGER NOT NULL DEFAULT 0,
  fraud_dataset_claims INTEGER NOT NULL DEFAULT 0,
  historical_flag_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  avg_claim_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS claims (
  id BIGSERIAL PRIMARY KEY,
  claim_number VARCHAR(64) NOT NULL UNIQUE,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  patient_id VARCHAR(64),
  patient_name VARCHAR(150) NOT NULL,
  patient_age INTEGER,
  patient_gender VARCHAR(24),
  patient_city VARCHAR(100),
  patient_state VARCHAR(16),
  policy_number VARCHAR(64) NOT NULL,
  policy_exp_date DATE,
  provider_id BIGINT NOT NULL REFERENCES providers(id),
  hospital_id VARCHAR(32),
  provider_type VARCHAR(64),
  provider_specialty VARCHAR(80),
  claim_type VARCHAR(64) NOT NULL,
  admission_type VARCHAR(40),
  discharge_type VARCHAR(64),
  diagnosis_code VARCHAR(32) NOT NULL,
  procedure_code VARCHAR(32) NOT NULL,
  num_procedures INTEGER NOT NULL DEFAULT 1,
  service_date DATE NOT NULL,
  claim_date DATE,
  billed_amount NUMERIC(14,2) NOT NULL CHECK (billed_amount > 0),
  approved_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  deductible NUMERIC(12,2) NOT NULL DEFAULT 0,
  copay NUMERIC(12,2) NOT NULL DEFAULT 0,
  length_of_stay INTEGER NOT NULL DEFAULT 0,
  distance_miles NUMERIC(10,2) NOT NULL DEFAULT 0,
  submitted_late BOOLEAN NOT NULL DEFAULT FALSE,
  is_fraudulent BOOLEAN,
  is_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(32) NOT NULL DEFAULT 'Submitted'
    CHECK (status IN ('Submitted', 'Under Review', 'Flagged', 'Investigating', 'Approved', 'Denied')),
  risk_score INTEGER NOT NULL DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
  risk_level VARCHAR(16) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
  risk_recommendation TEXT,
  risk_factors_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  assigned_to VARCHAR(120),
  reviewer_notes TEXT,
  source_dataset VARCHAR(32) NOT NULL DEFAULT 'user',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fraud_alerts (
  id BIGSERIAL PRIMARY KEY,
  claim_id BIGINT NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  severity VARCHAR(16) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
  rule_code VARCHAR(64) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'Open'
    CHECK (status IN ('Open', 'Investigating', 'Resolved', 'Dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolved_by VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  user_name VARCHAR(150) NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(120),
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS etl_runs (
  id BIGSERIAL PRIMARY KEY,
  run_code VARCHAR(40) NOT NULL UNIQUE,
  status VARCHAR(24) NOT NULL,
  extracted_rows INTEGER NOT NULL,
  transformed_rows INTEGER NOT NULL,
  duplicates_flagged INTEGER NOT NULL,
  invalid_records INTEGER NOT NULL,
  quality_score NUMERIC(5,2) NOT NULL,
  duration_ms INTEGER NOT NULL,
  stages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  checks_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  output_path TEXT,
  triggered_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genai_artifacts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  artifact_type VARCHAR(48) NOT NULL,
  claim_ref VARCHAR(64),
  title VARCHAR(220) NOT NULL,
  content TEXT NOT NULL,
  provider VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Covering indexes for high-throughput dashboard & registry queries
CREATE INDEX IF NOT EXISTS idx_pg_claims_policy ON claims(policy_number);
CREATE INDEX IF NOT EXISTS idx_pg_claims_risk ON claims(risk_level, risk_score DESC);
CREATE INDEX IF NOT EXISTS idx_pg_claims_status ON claims(status);
CREATE INDEX IF NOT EXISTS idx_pg_claims_fraud ON claims(is_fraudulent);
CREATE INDEX IF NOT EXISTS idx_pg_claims_service_date ON claims(service_date DESC);
CREATE INDEX IF NOT EXISTS idx_pg_claims_factors_gin ON claims USING GIN(risk_factors_json);
CREATE INDEX IF NOT EXISTS idx_pg_alerts_status ON fraud_alerts(status, severity);
CREATE INDEX IF NOT EXISTS idx_pg_audit_created ON audit_logs(created_at DESC);
