-- Transitional DEV 0.2 storage, not the final normalized 98-entity physical schema.
CREATE SCHEMA IF NOT EXISTS valora_sandbox;
CREATE TABLE IF NOT EXISTS valora_sandbox.state_lock(id integer PRIMARY KEY CHECK (id=1), revision integer NOT NULL CHECK (revision>=0));
CREATE TABLE IF NOT EXISTS valora_sandbox.metadata(key text PRIMARY KEY, payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS valora_sandbox.records(collection text NOT NULL, record_key text NOT NULL, tenant text NOT NULL, payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'), PRIMARY KEY(collection,record_key), CHECK (collection IN ('transactions','customers','rates','stock','cash','events','reconciliations','commands','accounts','sessions','login_limits','shifts','cash_movements','stock_transfers','ledger_entries','correction_cases','kyc_profiles','kyc_requests','kyc_documents','screening_cases','watchlist_entries','aml_cases','merge_requests','import_batches','import_groups','report_snapshots','org_branches','org_locations','tenant_settings','invoice_templates','document_types','currency_favorites','customer_imports','document_payloads','legal_profiles','bank_references','opening_stock_batches','underlying_documents','lku_drafts','beta_feedback','permission_policies','permission_history')));
CREATE INDEX IF NOT EXISTS records_tenant_collection ON valora_sandbox.records(tenant,collection);
CREATE UNIQUE INDEX IF NOT EXISTS unique_invoice ON valora_sandbox.records(tenant,(payload->>'invoice_no')) WHERE collection='transactions' AND payload->>'invoice_no' IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS unique_cif ON valora_sandbox.records(tenant,(payload->>'cif')) WHERE collection='customers';
ALTER TABLE valora_sandbox.records DROP CONSTRAINT IF EXISTS stock_nonnegative;
ALTER TABLE valora_sandbox.records ADD CONSTRAINT stock_nonnegative CHECK(CASE WHEN collection='stock' THEN (payload->>'physical')::numeric>=0 AND (payload->>'reserved')::numeric>=0 AND (payload->>'reserved')::numeric <= (payload->>'physical')::numeric ELSE true END);
ALTER TABLE valora_sandbox.records DROP CONSTRAINT IF EXISTS cash_nonnegative;
ALTER TABLE valora_sandbox.records ADD CONSTRAINT cash_nonnegative CHECK(CASE WHEN collection='cash' THEN (payload->>'amount')::numeric>=0 ELSE true END);
INSERT INTO valora_sandbox.state_lock(id,revision) VALUES(1,0) ON CONFLICT DO NOTHING;
