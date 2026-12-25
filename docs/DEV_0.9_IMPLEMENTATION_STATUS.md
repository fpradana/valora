# VALORA DEV 0.9 — Implementation and release status

**SIMULATION ONLY. Not release candidate approval.** Source increment from actual DEV 0.8 ZIP. Baseline user Windows QA: 107 backend and 101 browser checks passed, build/typecheck passed, 0 browser errors. New evidence below pertains to DEV 0.9 only.

| Area | Delta | Evidence / remaining gap |
|---|---|---|
| Transaction | Filter currency/payment; journal shortcut, summary drawer; live allocation feedback | New domain filter test PASS; browser pending; financial posting unchanged |
| KYC | Scoped history; tabbed workspace; limited CIF CSV export | 2 backend tests PASS; no vault/import CIF/full XLSX |
| Admin | Versioned synthetic document type catalog; builtins protected | 2 domain tests PASS; browser pending; no official document requirement config |
| Rates | Personal currency favorites | Domain scope/version test PASS; browser pending; no BI reference feed |
| Reports | Internal HTML print file from permission-checked snapshot export | Source implemented; browser/manual pending; v2/v3 definitions retained, no regulator exports |
| DB | 2 new typed projection tables, KYC document type column, migration 0007; allowlist migrasi lama diperluas untuk reapply | Codec/projection test PASS; real PG migrations and 6 integration tests NOT_RUN |
| UI | Collapsible sidebar, sortable primitive cells, drawer, tabs, toast, initial skeleton, period controls, payment feedback | Comparator test PASS; syntax checked; visual render/interaction pending |
| Rich seed | 102 transactions, 3 branches, 15 days, 97 clearing entries | Seed/invariants PASS; 7-account rich dashboard screenshot suite prepared |
| Backup | Retains DEV 0.8 friendly errors and non-overwrite restore | Existing tests PASS; native PG backup/recovery not tested |
| QA | 115 backend; 105 baseline browser + 7 rich checks prepared; Windows PG disposable runner | Backend PASS, browser/PG pending. 121-case UAT matrix NOT_RUN |

## Sources and trace

- DEV 0.8 code, Windows QA ZIP (2026-12-05T06-15-00-270Z; 92 screenshots), existing V1.6 visual direction, feature parity register and prior QA.
- Manual SINTA 211 pages, target delta reviewed at pages 30, 33–34, 56, 131–138 and export chapters; PRD v0.2 Post Audit, Business Logic v0.1, Technical Contracts V1.0 (49 UAT + 60 technical cases).
- This is a delta audit of previous 188-step register, not independent re-execution of all steps or all 159 endpoints. Formal parity sign-off remains 0/188. Existing 14 report definitions remain internal only.

## Release blockers

1. Next.js build, full TypeScript, browser QA and visual review on Windows for DEV 0.9.
2. Six real PostgreSQL integration tests; native DB backup/restore and load/concurrency tests. JSONB remains canonical; 33 typed projection tables not 98-entity canonical ERD. No RLS certification.
3. Independent security and permission audit, formal UAT and full feature parity field-by-field. Current UI table pagination/sort is client-side, not server query acceleration.
4. D-01–D-20 open: official AML and reporting, accounting/HPP, production controls, regulatory formats and legal review. No real data, no automatic reporting or real operations.

No Figma/Codex/Work call or paid services used. No external hosting. No npm dependencies installed in the builder. Local domain and HTTP tests, seed, benchmark and syntax verification are not a substitute for browser or database testing.
