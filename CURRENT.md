# VALORA active context
Branch: work/cp95-cp99

## CP97D consolidated search — candidate ready for batch gate

Base `7b67949ad597550181ac43269fd421dff8b550a7` (CP97 baseline CI 51963434503 SUCCESS, PG 51963434480 SUCCESS as supplied). Tested implementation `7af53a082445a0569fc253fd8415c3c45832059b`.

- `src/report15.mjs`, `src/report-preflight997.mjs`, `app/components/operations.jsx`: analytic CONSOLIDATED search via existing receipt/historical name matcher, unchanged validation and scope. `src/sql-report71.mjs`: searched native previews use scoped projection, preserving Unicode and snapshot/drilldown hashes. `src/xlsx-export.mjs` and shared UI: consolidated snapshot sheet `Transaksi Konsolidasi`.
- `tests/cp97d-consolidated-search.test.mjs` and `tests/postgres.integration.mjs`: focused regression and actual disposable PostgreSQL coverage. Targeted report/export/theme 32/32 PASS, syntax 852/852 PASS, TypeScript PASS. PostgreSQL 19 fresh migration, CP97D 1/1, integrity PASS; separate local cluster stopped. Full regression, build, smoke and PG16 batch gate pending CI. Browser/manual UAT NOT_RUN.
- CP97 overlay supports IDs 19-144 and 19-146, preserving historical statuses and formal UAT. Bounded audit 18-140–20-155: exact SINTA layout/columns, consolidated LINES name column and detail panel acceptance remain open. Frozen Classic source retains ALL-only search and generic XLSX name; active editions mount shared UI.
- Evidence `D:/AI/Sandbox/cp97d-targeted.tap`, `cp97d-pg.tap`, `cp97d-syntax.log`, `cp97d-tsc.log`, `cp97d-migrate.log` (same directory). See `docs/checkpoint-v20-97-parity-overlay.md`.

CP92 policy-blocked. Production/Commercial HOLD. No main merge. Next: coordination agent verifies batch CI and selects next bounded parity gap.
