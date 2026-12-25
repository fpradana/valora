-- Optional policy fields; legacy templates remain NULL and immutable.
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS reset_period text CHECK (reset_period IN ('NONE','DAILY','MONTHLY','YEARLY'));
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS counter_scope text CHECK (counter_scope IN ('SHARED','DIRECTION'));
