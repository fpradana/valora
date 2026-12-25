-- Additive projection only. Preserve original ISO timestamp spelling for lossless comparison.
-- Existing rows are populated by the existing canonical projection synchronization.
ALTER TABLE valora_finance.rates ADD COLUMN IF NOT EXISTS quote_unit text;
ALTER TABLE valora_finance.rates ADD COLUMN IF NOT EXISTS as_of text;
