-- Canonical scoped audit and worklist lookups; no data mutation.
CREATE INDEX IF NOT EXISTS v24_records_pending_review ON valora_sandbox.records(tenant,(payload->>'branch'),record_key) WHERE collection='transactions' AND payload->>'review'='PENDING' AND payload->>'workflow'='SUBMITTED';
CREATE INDEX IF NOT EXISTS v24_records_audit_scope ON valora_sandbox.records(tenant,(payload->>'branch'),record_key) WHERE collection='events';
