-- Persist the staged governance identity in the typed projection.
-- This is storage compatibility only; login and RBAC runtime remain disabled on PostgreSQL.
ALTER TABLE valora_finance.app_accounts DROP CONSTRAINT IF EXISTS app_accounts_role_check;
ALTER TABLE valora_finance.app_accounts ADD CONSTRAINT app_accounts_role_check CHECK (role IN ('Teller','Manager','Owner','Compliance','Admin','SuperAdmin'));
ALTER TABLE valora_finance.app_accounts DROP CONSTRAINT IF EXISTS app_accounts_superadmin_scope_check;
ALTER TABLE valora_finance.app_accounts ADD CONSTRAINT app_accounts_superadmin_scope_check CHECK (role <> 'SuperAdmin' OR (branch IS NULL AND location IS NULL));
