# DEV 0.71 — Backlog recovery checkpoint, not final release

Source starts at actual DEV 0.70. Last verified Windows baseline remains DEV 0.50. Do not schedule user QA yet: technical gaps remain, and current browser/build/PG tests have not run. Version 0.71 is intentional; no claim of independent releases 0.72–0.78 or completion of all backlog.

## Implemented
- Review queue UI uses applied server filters, server pagination and full-result summary; SQL paging/default order or scoped text/sort fallback. Old unpaged API remains compatible.
- PAYMENT analytical drilldown distinguishes matching legs from whole-transaction totals, counts unique transactions, honors scope and preview hash.
- Branch monitoring historical calendar-date, branch and BNS/BNB filters, zero days, current-state nominal versus actual, chart and branch summaries. Not historical balances or cash flow. No fabricated compliance rankings.
- CIF merge preview compares masked approved profiles and related history counts; stale preview/approval blocked. Archive-source policy preserves original transaction references. No automatic identity field merge or transfer of history. Legacy API remains compatible. KYC document summary reflects recorded metadata only.
- Rate history filter/pagination and exact prior/new price/version; stock movement event detail; expanded invoice preview. Browser proof pending.
- Scoped SQL reads for 14 reports and historical monitoring, selecting required collections/fields; reuse domain arithmetic. Not SQL-native aggregation or relational canonical write migration. Query-double test verifies all 14 report contracts, three views and role scopes; real SQL still NOT_RUN.
- Strict object-only JSON parsing including rejection of false/zero/null/empty string. Existing financial write policy unchanged.
- Manual: extracted numbered guide requirements for all 188 registered pages, preserving prior formal status. 17 pages get targeted source/test deltas. Other field-level verification still open. Ranked backlog, policy register, 177 UAT entries (all formal NOT_RUN).

## Actual evidence
- 238/238 local Node tests, 7 additional since DEV70. Full output in test-results-dev71.txt.
- Eight JSX files parse, MJS syntax checks pass. Not full TypeScript validation.
- 102 rich transactions, 44 shifts, 97 ledger entries, debit = credit Rp462,798,500, invariants PASS.
- Actual loopback HTTP on isolated JSON with 1,000 drafts + 120 completed, 3 routes, 25 reads each, 5 concurrent readers. All compared to domain expected values. See http-benchmark-dev71.txt. PG runner has additional HTTP benchmark against isolated 10,120 data, NOT_RUN. Not production SLA.
- 148 expected browser checks (146 baseline + 2 prepared); 23 PG integration tests (22 + 1 prepared). Build, typecheck, actual browser, real PG and actual PG HTTP scale NOT_RUN. Offline dependency install attempt failed ENOTCACHED (Playwright package missing). No new dependency or migration.

## Outstanding technical gates
1. Complete field/action comparison for remaining manual steps, with source and actual browser evidence; formal status still 18 AVAILABLE_SIM / 23 DIFFERENT_CONTROL / 114 PARTIAL / 33 POLICY_BLOCKED. 17 targeted deltas are not 17 formal closures.
2. BNS/BNB representative lifecycle, all invoice fields and layout acceptance, approval/retry/partial settlement end-to-end coverage and complete transaction/detail audit. Admin settings, profile field validation, full customer lifecycle and account UX remain to audit.
3. Remaining rate filter/detail and low-stock monitoring, cash/shift detail and reconciliation review, full report column/filter/print/export acceptance, monitoring period presets, ranked historical charts and nominal trend by direction.
4. Canonical relational write prototype/reconciliation and staged migration, SQL aggregation with exact parity, real PostgreSQL HTTP and concurrent financial load. Do not change canonical financial writes in one unsafe batch.
5. Security audit (session/CSRF, import/export/redaction, backup, limits and scope) beyond existing automated regressions; independent review separate. Full-resolution visual defect review and actual browser responsive/keyboard/focus tests. Design remains green, full header sorting preserved.
6. Execute build/typecheck/browser/PG with real dependencies and disposable DBs; then one cumulative Windows QA. Formal user UAT and production approval separate.

No production gate or financial policy opened. Do not use real PII. See DECISION_REGISTER_DEV_0.71.md.
