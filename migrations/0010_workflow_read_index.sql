-- DEV19: supporting index for scoped workflow/date projection reads.
CREATE INDEX IF NOT EXISTS v19_tx_workflow_scope ON valora_finance.transactions(tenant,branch,workflow,business_date DESC,id);
