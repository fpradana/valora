-- Canonical scoped read indexes; no mutation of data or projection schema.
CREATE INDEX IF NOT EXISTS v20_records_branch_scope ON valora_sandbox.records(collection,tenant,(payload->>'branch'));
CREATE INDEX IF NOT EXISTS v20_records_tx_scope ON valora_sandbox.records(tenant,(payload->>'branch'),(payload->>'location'),(payload->>'workflow')) WHERE collection='transactions';
CREATE INDEX IF NOT EXISTS v20_records_kyc_customer ON valora_sandbox.records(collection,tenant,(payload->>'customer_id'),(payload->>'branch')) WHERE collection IN ('kyc_profiles','kyc_requests');
