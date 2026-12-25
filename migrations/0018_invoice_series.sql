-- Optional immutable simulation invoice series. NULL preserves legacy template rows.
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS series text CHECK(series ~ '^[A-Z0-9]{0,12}$');
