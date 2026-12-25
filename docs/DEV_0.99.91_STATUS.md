# VALORA DEV 0.99.91 — Dedicated Security QA

Baseline 0.99.90; last complete Windows QA 0.99.84 (1055/1055). No application business logic, permission matrix, financial engine, schema, or dependency changes. Mode production remains blocked. This iteration builds test infrastructure for the authentication work of 0.99.85–90.

- `scripts/security-cases9991.mjs`: shared 12 HTTP scenario groups, including exact concurrency response codes, valid cross-tenant MFA target, original-session cancellation, real idle expiry. JSON and PostgreSQL runners share cases but storage guarantees differ.
- `scripts/security-browser9991.mjs`: four Playwright scenario groups over actual Next.js, including enrollment, login and maker-checker recovery with separate browser contexts. No screenshots/traces or raw input data retained.
- `scripts/qa-security-pg9991.mjs`: loopback maintenance URL and explicit consent, random disposable database, isolated physical project/dependency copy, migration, synthetic seed, build, typecheck, security health, HTTP, browser, integrity, stop/drop/cleanup. MFA key random and ephemeral; working database/config not loaded. Required binding, idle 60s, absolute TTL 900s. Fail-fast with remaining cases NOT_RUN. `scripts/security-gate9991.mjs` enforces exact stages, case names, run/version and policy; three new unit tests verify evidence and fixture input handling.
- `scripts/qa-security-json9991.mjs`: isolated JSON HTTP rehearsal; does not satisfy dedicated PostgreSQL gate. No full preflight claimed.
- Standard release target 812 + 242 + 7 + 42 = 1103. Dedicated target 12 HTTP + 4 browser = 16, in addition to standard. Total target 1119. No prior tests removed. Formal UAT 0/218.

Run both Windows commands as specified in SECURITY_QA_RUNBOOK_DEV_0.99.91.md. Dedicated security suite must pass independently; no production release acceptance. PostgreSQL and browser not available locally. Offline PostgreSQL key rotation, privileged recovery, failed authentication audit, production key custody, and manual security acceptance remain open.

## Executed evidence
- Full local unit/HTTP regression 812/812 PASS, 0 failed/cancelled/skipped/todo. Targeted evidence tests rerun after final scenario refinements: 3/3 PASS.
- Shared HTTP security suite on isolated JSON HTTP server: 12/12 PASS on both initial and final strengthened run, cleanup PASS. Includes real idle expiry and two parallel request pairs. This is not PostgreSQL/native SQL or browser proof.
- Dedicated PostgreSQL runner negative startup check: expected nonzero exit and no database created without confirmation; not a successful PostgreSQL QA run.
- Syntax checks of six new modules/tests PASS. No full preflight, seed benchmark, production build, TypeScript, PostgreSQL or Playwright runtime executed here (dependencies absent). No formal UAT.
