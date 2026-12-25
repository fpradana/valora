-- Metadata only. Content remains in canonical sandbox records. Immutable evidence.
CREATE TABLE IF NOT EXISTS valora_finance.underlying_documents(
 tenant text NOT NULL REFERENCES valora_finance.tenants,id text NOT NULL,branch text NOT NULL,location text NOT NULL,
 transaction_id text NOT NULL,customer_id text NOT NULL,actor text NOT NULL,
 document_type text NOT NULL CHECK(document_type IN ('DECLARATION','UNDERLYING_FORM','INVOICE_DEMO','OTHER_DEMO')),
 file_name text NOT NULL,sha256 text NOT NULL CHECK(sha256 ~ '^[0-9a-f]{64}$'),byte_length integer NOT NULL CHECK(byte_length BETWEEN 1 AND 8192),
 at timestamptz NOT NULL,synthetic boolean NOT NULL CHECK(synthetic),PRIMARY KEY(tenant,id),
 FOREIGN KEY(tenant,transaction_id) REFERENCES valora_finance.transactions(tenant,id),
 FOREIGN KEY(tenant,customer_id) REFERENCES valora_finance.customers(tenant,id),
 FOREIGN KEY(tenant,branch,location) REFERENCES valora_finance.locations(tenant,branch,location));
