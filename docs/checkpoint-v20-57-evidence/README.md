# VALORA V2.0 — CP57: PostgreSQL integration remediation

Baseline: CP56, local QA run 13e9923f4b7149b79798ca3a38b274d5. Verified source fingerprint: 888 files, SHA-256 fa6b96aca9b49f3fe2525dbcaacf96734847d081faefc5ff5d7ccef3bb20f8e1. The local run reported 1406/1406 unit/HTTP, 261/261 standard and 7/7 rich browser checks (zero browser errors), production build and TypeScript PASS, PostgreSQL integration 47/51, mixed scale benchmark PASS. Migration replay and logical backup/restore were not reached in the integration runner. JSON RBAC browser evidence is from CP55, not CP56.

## Remediation
- DEV55: export includes new journal columns from CP38; find the archive reason column by name, assert row/column shape and all four archive metadata fields rather than an obsolete index. Preserve native/domain parity and scoped search/drilldown assertions.
- CP50 staged permission test: typed `app_accounts` allowed only five legacy roles. Add migration 0025 allowing the staged SuperAdmin identity in storage with null branch and location; reject unknown roles and operator assignment. No authentication or operational authorization is enabled for PostgreSQL. Rehearsal configuration remains fail-closed.
- Rollback and forged-record tests depended on a successful concurrency test. Initialize policy/account fixtures independently and idempotently. Assert records exist before testing constraint violations; require the expected SQLSTATE and constraint name. Test missing history ID, forbidden operator scope, unknown role, and legacy authentication rejection. These are assertions in the actual PostgreSQL suite, not simulated proof of SQL behavior.
- Update migration discovery, candidate fingerprint allowlist, current runner and unit gate. No source application, financial formula, theme, static demo or business rule change.

## Next action (Windows, disposable synthetic data only)
Extract CP57 into a separate folder. Run `RUN_CP57_QA.cmd -PostgreSQLOnly`. Use local PostgreSQL, never a live database or copied production .env. Upload the new ZIP under QA_CP57_RESULTS. All 51 integration cases, migration replay (permission digest unchanged), logical backup/restore, PostgreSQL browser and scale checks must pass. The runner will delete the disposable databases it creates. No need to reinstall PostgreSQL if the CP56 local setup works.

Actual PostgreSQL, Next build, TypeScript, Playwright and Windows runner were not executed for CP57 in this environment. The previous CP56 browser result is historical, not CP57 evidence. Dynamic RBAC PostgreSQL runtime, complete operational Super Admin access, dedicated security QA, final accounting policy and formal UAT remain open. No production release accepted.
