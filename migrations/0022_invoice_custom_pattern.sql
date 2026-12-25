ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS number_pattern text CHECK (length(number_pattern)<=80);
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS kupva_code text CHECK (kupva_code ~ '^[A-Z0-9]{0,12}$');
ALTER TABLE valora_finance.invoice_templates ADD COLUMN IF NOT EXISTS template_name text CHECK (length(template_name)<=64);
