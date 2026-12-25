# DEV 0.79 — relational catalogue shadow checkpoint
From DEV 0.78; Windows verified baseline remains 0.50. SIMULATION_ONLY.

- Added bounded typed document catalogue shadow comparison using existing document_types projection and canonical order under the same writer lock. Explicit local CLI `npm run db:shadow-catalogue` (QA database: `npm run db:shadow-catalogue -- --qa`). Exact field/shape, timestamp, duplicate, extra/missing, tenant and order validation; compare catalogue views for authorized roles. Read-only, no repair, no canonical switch; no new migration. Actual PostgreSQL execution pending.
- Inventory of all 37 canonical collection names and 38 projection table specs, with observed top-level field names from a synthetic sample of 14 populated collections. No record values. Name overlap is not semantic coverage; remaining 23 collections and nested structures require fixtures and mapping. See RELATIONAL_FIELD_INVENTORY_DEV_0.79.json.
- Admin document catalogue origin (built-in/custom) and status filters; responsive toolbar and reset; does not invent official document categories or legal requirements. Existing browser scenario extended.

Evidence: 263/263 local Node tests, 8/8 JSX syntax checks, rich dataset 102 transactions, 44 shifts, 97 ledger entries, debit/credit 462798500 each. PG integration scenario prepared (30 cumulative); no PG/browser/build/full TypeScript execution here. UAT 197 NOT_RUN. Formal parity statuses unchanged. No new dependency or migration. No financial engine or policy gate changes.

Outstanding: canonical migration mapping, backfill, shadow tests for other collections and dual-write, actual SQL aggregation validation, full field-by-field SINTA audit, master lifecycle, company profile, security review, visual/accessibility QA, actual Windows QA and UAT. Checkpoint only.
