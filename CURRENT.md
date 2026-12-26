## CP97F — Verified automated gate

CP97F verified source be14b01e0642f4a47ccb7c19830881a48f0d94ba: baseline 51972057638 SUCCESS (1601/1601 regression, build PASS); PostgreSQL 51972057601 SUCCESS. Searched CONSOLIDATED drilldown alone projects historical customer_label; client verifies name/receipt match. Existing SQL/domain equivalence regression passes. No formal UAT, browser QA or full recap parity claim. CP92 blocked; Production/Commercial HOLD.

# VALORA active context
Branch: work/cp95-cp99

## CP97D consolidated search — CI verified; CP97E LINES snapshot candidate

Base `7b67949ad597550181ac43269fd421dff8b550a7` (CP97 baseline CI 51963434503 SUCCESS, PG 51963434480 SUCCESS as supplied). Tested implementation `7af53a082445a0569fc253fd8415c3c45832059b`.

- `src/report15.mjs`, `src/report-preflight997.mjs`, `app/components/operations.jsx`: analytic CONSOLIDATED search via existing receipt/historical name matcher, unchanged validation and scope. `src/sql-report71.mjs`: searched native previews use scoped projection, preserving Unicode and snapshot/drilldown hashes. `src/xlsx-export.mjs` and shared UI: consolidated snapshot sheet `Transaksi Konsolidasi`.
- `tests/cp97d-consolidated-search.test.mjs` and `tests/postgres.integration.mjs`: focused regression and actual disposable PostgreSQL coverage. Targeted report/export/theme 32/32 PASS, syntax 852/852 PASS, TypeScript PASS. PostgreSQL 19 fresh migration, CP97D 1/1, integrity PASS; separate local cluster stopped. CP97D GitHub baseline 51968848320 SUCCESS (1598/1598, build SUCCESS); PostgreSQL 51968848324 SUCCESS (3/3 jobs). CP97E adds the historical Nasabah (snapshot) column to CONSOLIDATED analytic LINES, with a focused regression; CP97E final source b59bfababc6378b8b31098a2e6aa49538bd6df06: baseline 51970045069 SUCCESS (1600/1600, build PASS), PG 51970045058 SUCCESS. PDF 19-column allowance restricted to ALL and CONSOLIDATED LINES; 500-row cap unchanged. Browser/manual UAT NOT_RUN.
- CP97 overlay supports IDs 19-144 and 19-146, preserving historical statuses and formal UAT. Bounded audit 18-140–20-155: exact SINTA layout/columns, exact SINTA LINES columns and detail panel acceptance remain open. Frozen Classic source retains ALL-only search and generic XLSX name; active editions mount shared UI.
- Evidence `D:/AI/Sandbox/cp97d-targeted.tap`, `cp97d-pg.tap`, `cp97d-syntax.log`, `cp97d-tsc.log`, `cp97d-migrate.log` (same directory). See `docs/checkpoint-v20-97-parity-overlay.md`.

CP92 policy-blocked. Production/Commercial HOLD. No main merge. Next: CP97F bounded parity audit; browser and formal UAT remain NOT_RUN.
