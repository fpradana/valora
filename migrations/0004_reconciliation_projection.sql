-- DEV 0.6: immutable reconciliation read projection; no posting.
SET LOCAL search_path TO valora_finance,public;
CREATE TABLE IF NOT EXISTS reconciliations(tenant text NOT NULL,id text NOT NULL,branch text NOT NULL,location text NOT NULL,expected_idr numeric(24,0) NOT NULL CHECK(expected_idr>=0),actual_idr numeric(24,0) NOT NULL CHECK(actual_idr>=0),variance_idr numeric(24,0) NOT NULL,at timestamptz NOT NULL,PRIMARY KEY(tenant,id),FOREIGN KEY(tenant,branch,location) REFERENCES locations,CHECK(variance_idr=actual_idr-expected_idr));
CREATE INDEX IF NOT EXISTS reconciliation_scope_at ON reconciliations(tenant,branch,location,at DESC);
