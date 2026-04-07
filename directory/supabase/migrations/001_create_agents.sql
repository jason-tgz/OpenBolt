CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  endpoint_url TEXT NOT NULL,
  price_sats INTEGER NOT NULL DEFAULT 0,
  lightning_address TEXT NOT NULL,
  mcp_schema JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_agents_name_trgm
  ON agents USING gin (name gin_trgm_ops);

CREATE INDEX idx_agents_description_trgm
  ON agents USING gin (description gin_trgm_ops);
