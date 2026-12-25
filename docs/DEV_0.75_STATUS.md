# DEV 0.75 — Linked cash recount and analytical workflow filter
Checkpoint from actual DEV 0.74; Windows baseline remains DEV 0.50. SIMULATION_ONLY. No new dependency, migration, policy or financial write mechanism.

## Implemented
- Independent recount follow-up: after RECOUNT_REQUIRED, a scoped recorder other than the requesting reviewer can record a new snapshot against an explicitly confirmed current expected cash amount. Actual amount and reason required. Old observation remains immutable; link and reason stored in append-only event. Original review shows RECOUNT_RECORDED and child reference, child shows parent. Duplicate/stale/unauthorized attempts rejected; same idempotency key returns same result. New variance requires independent review. No cash, stock or ledger adjustment. No enforced deadline or escalation.
- UI exposes recount from reconciliation detail; actual amount starts blank, expected cash comes from scoped workspace and is revalidated server-side. Browser rendering and interactions not verified.
- Analytical transaction report workflow filter for eligible SUBMITTED/FINANCIAL_REVIEW, combined with existing filters; snapshot, aggregates, drilldown and PDF/HTML metadata share normalized filter. No new regulatory definitions, no change to legacy report eligibility. SQL scoped read still uses JS domain calculation, not SQL aggregation.
- Added audit label; three baseline report entries updated with evidence. Formal parity statuses unchanged. Two UAT scenarios added, all UAT NOT_RUN.

## Actual evidence
255/255 Node tests PASS including two new tests. Eight JSX files parse with global TypeScript parser (not typecheck). Rich synthetic dataset validated: 102 transactions, 44 shifts, 97 ledger entries, debit/credit 462798500. Added one PostgreSQL integration scenario, NOT_RUN. Next build, full TypeScript, browser and PostgreSQL actual NOT_RUN: dependencies absent. No new browser scenario at this checkpoint; UAT steps provided.

## Outstanding
Representative master lifecycle, final invoice/numbering policy, complete KYC/document eligibility and CIF merge policy, company/admin lifecycle, field-by-field 14 report mapping, relational canonical writes and SQL aggregation, HTTP PostgreSQL performance, independent security review, global visual/accessibility QA, manual field validation and UAT. Recount follow-up implemented, but escalation/deadlines/adjustments remain open. Do not request user QA yet. Policy gates remain locked.
