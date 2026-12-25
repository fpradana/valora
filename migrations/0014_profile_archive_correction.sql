-- Add nullable projections for new metadata, leaving prior records unknown rather than inventing values.
ALTER TABLE valora_finance.transactions ADD COLUMN IF NOT EXISTS archive jsonb;
ALTER TABLE valora_finance.correction_cases ADD COLUMN IF NOT EXISTS transaction_version integer;
ALTER TABLE valora_finance.correction_cases ADD COLUMN IF NOT EXISTS transaction_snapshot jsonb;
ALTER TABLE valora_finance.correction_cases ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE valora_finance.tenant_settings ADD COLUMN IF NOT EXISTS company_profile jsonb;
CREATE INDEX IF NOT EXISTS v28_archive_day ON valora_sandbox.records(tenant,(payload->'archive'->>'day')) WHERE collection='transactions' AND payload->>'workflow'='ARCHIVED';
