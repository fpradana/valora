-- Additive, idempotent indexes for scoped history; canonical data and typed projections unchanged.
CREATE INDEX IF NOT EXISTS v90_customer_history ON valora_sandbox.records(tenant,(payload->>'customer_id'),(payload->>'business_date')) WHERE collection='transactions';
CREATE INDEX IF NOT EXISTS v90_customer_link ON valora_sandbox.records(tenant,(payload->>'canonical_id')) WHERE collection='customers';
