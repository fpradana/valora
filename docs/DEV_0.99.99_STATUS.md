# DEV 0.99.99 — Beta LKU PostgreSQL migration remediation

## Windows evidence (0.99.98)
Standard run e4f273eb57284a56940b2d8be83978c4: 844 unit/HTTP, 246/247 main browser, 7 rich browser, 42 PostgreSQL integration PASS; full-stack runner FAIL. Dedicated run 0cccdbc0b390f9776f43b0892e0fd69e: 16/16 and 13/13 lifecycle stages PASS; 26/26 browser checkpoints PASS. The run IDs are separate by design. Production build, TypeScript, migration stages, logical backup/restore, scale benchmark and cleanup passed. Total 1,155/1,156 automated cases. Formal UAT not run.

Failed case: DEV9998 LKU per-currency draft validation and persisted monthly scope. POST /api/v1/reports/lku-draft HTTP 500. Server log identifies SQLSTATE 23514 / valora_sandbox.records / records_collection_check / lku_drafts. Migration 0019 was shipped but scripts/migrate.mjs listed only 0001–0018. Constraint violation prevents commit. No evidence that extending browser timeout would fix this.

## Changes
- Discover numbered SQL migrations in lexical order; reject empty, duplicate/missing intermediate numbering and incompatible canonical collection checks before connecting. Apply each inside existing transaction; report filenames, not credentials.
- Synchronize collection CHECK in 0001, 0002, 0006, 0007 and 0019 to current codec allowlist. Earlier migrations are replayed by existing architecture; keeping obsolete narrow CHECKs would reject populated LKU data before 0019 could run. 0019 definition unchanged; no arbitrary unknown collection allowed. Existing migration files intentionally updated for replay compatibility, not an immutable checksum-ledger migration system.
- Preserve all application UI, business rules, report restrictions and existing assertions.
- Add three unit regressions and one disposable PostgreSQL integration case covering LKU create/read/update across stores, idempotent replay, stale version, large integer precision, unchanged financial state and unknown collection rejection. Leave draft in disposable DB for runner's existing reapply and logical backup/restore stages. PG integration case authored, not locally executed.
- No new dependencies; no deployment changes.

## Acceptance
Target 847 unit + 247 main browser + 7 rich browser + 43 PG + 16 dedicated = 1,160. Run RUN_PG_ALL_QA.cmd then RUN_SECURITY_PG_QA.cmd using a fresh extraction and disposable local PostgreSQL only. Required: prior failing LKU browser case passes; new PG case passes; reapply and backup/restore with LKU persisted pass. No formal UAT or production acceptance claim. Beta onboarding/feedback and remaining SINTA parity work deferred until this defect is verified.
