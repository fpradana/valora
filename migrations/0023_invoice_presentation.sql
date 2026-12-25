ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS header_mode text CHECK (header_mode IN ('CUSTOM','PROFILE'));
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS subtitle text CHECK (length(subtitle)<=200);
