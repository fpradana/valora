-- DEV22: lifecycle state included in typed projection. Canonical records remain source of truth.
ALTER TABLE valora_finance.rates ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
