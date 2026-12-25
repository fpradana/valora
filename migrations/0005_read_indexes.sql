-- DEV 0.7: indexes for future scoped SQL reads; runtime remains JSONB canonical.
CREATE INDEX IF NOT EXISTS v07_tx_scope_date ON valora_finance.transactions(tenant,branch,location,business_date DESC,id);
CREATE INDEX IF NOT EXISTS v07_event_scope_at ON valora_finance.events(tenant,branch,location,at DESC,id);
CREATE INDEX IF NOT EXISTS v07_kyc_queue ON valora_finance.kyc_requests(tenant,branch,status,created_at DESC);
CREATE INDEX IF NOT EXISTS v07_aml_queue ON valora_finance.aml_cases(tenant,branch,status,created_at DESC);
