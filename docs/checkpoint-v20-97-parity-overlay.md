# CP97 — SINTA traceability overlay (initial slice)
Historical baseline: scripts/fixtures/acceptance97.json, validated by scripts/acceptance97.mjs. Preserve all 188 historical statuses, 750 instructions and 218 formal UAT NOT_RUN records. This overlay is supporting evidence, not formal acceptance or a new parity percentage.

Tested source: 1349dc0938a590e2be27dfc4abddc39ac8679af1. Baseline CI 51961979986: 1590/1590, build PASS; PG 51961980008: all three jobs PASS. CP95B source 1a2be64a658a9cd6fa321073a430793c0beb4366: baseline 51938835727 and PG 51938835692 SUCCESS. Browser evidence is agent-reported; CP96B browser runner was not clean (wording assertion mismatch). No independent visual inspection of local evidence.

| Manual ID | Historical status retained | Supporting evidence | Remaining gap / limit |
|---|---|---|---|
| 14-107 | DIFFERENT_CONTROL | CP96B shared ImportWorkspace actual file upload | SINTA editable mass-input grid/add/delete not established |
| 14-109 | DIFFERENT_CONTROL | CP96B CSV/XLSX preview and commit, reader v9 | Draft-only review, not direct confirmed transaction |
| 14-110 | DIFFERENT_CONTROL | CP96B PARTIAL, duplicate blocking, group retry | Receipt issuance deliberately absent at import; exact SINTA result grid not established |
| 18-141 | PARTIAL | CP95 report QA; ALL filter tests | Exact manual filter/reset acceptance not independently verified |
| 18-142 | PARTIAL | CP95 export QA; CP96 XLSX exact text round-trip | ALL-specific full column and sheet acceptance not established by SUMMARY round-trip |
| 18-143 | PARTIAL | CP95 PDF render and geometry QA | Exact manual layout/print acceptance not established |
| 19-145 | PARTIAL | CP95 report QA and consolidation layout parameters | Exact manual filter/reset acceptance not independently verified |
| 19-146 | PARTIAL | CP95 export QA; CP96 shared XLSX writer | Exact Transaksi Konsolidasi sheet name and columns not established |

All eight records retain formal UAT NOT_RUN. Remaining 180 records not reassessed in this slice. No policy expansion, no frozen Classic edits, no financial changes. CP92 policy-blocked. Commercial/Production HOLD. Next: inspect remaining historical trace groups and prioritize evidence-backed non-policy gaps.

## CP97D — consolidated search and XLSX sheet name

Tested implementation source: `7af53a082445a0569fc253fd8415c3c45832059b` from CP97 `7b67949ad597550181ac43269fd421dff8b550a7`. Historical fixture and formal UAT remain unchanged.

- 19-144 (`PARTIAL`): shared analytic CONSOLIDATED search accepts trimmed, case-insensitive receipt or historical customer label in aggregate and LINES. Existing transaction filters, authorization and group/detail semantics are preserved. Native SQL uses the scoped projection for searched previews to preserve identical JS Unicode normalization and fingerprints; unsearched native aggregates retain the existing fast path.
- 19-146 (`PARTIAL`): shared XLSX export now uses `Transaksi Konsolidasi` for saved consolidated snapshots. Exact SINTA column set and manual acceptance remain open. Frozen Classic component source retains its ALL-only search and generic consolidated sheet name; active edition routing uses the shared component.
- Reviewed 18-140–20-155: ALL search and existing report filters/reset, SUMMARY date/bucket filters and live drilldown, saved exports and PDF parameters are present. Exact SINTA layouts, consolidated LINES customer-name column, regulatory formats, and detailed transaction panel acceptance remain open. No changes to columns, financial calculations, recorded USD reference or formal acceptance.

Fresh local evidence: targeted report/recap/export/theme regression 32/32, syntax 852/852, TypeScript PASS; separate PostgreSQL 19 cluster on loopback, fresh migration and focused CP97D integration 1/1 including SQL projection, drilldown, persistence and integrity PASS. Cluster stopped after testing. CI PostgreSQL 16 gate and full regression/build/smoke pending batch push. Browser/manual acceptance NOT_RUN. Raw logs: `D:/AI/Sandbox/cp97d-targeted.tap`, `cp97d-syntax.log`, `cp97d-tsc.log`, `cp97d-pg.tap`, `cp97d-migrate.log` (same directory). CP92 policy-blocked; Production/Commercial HOLD.

## CP97E — Consolidated analytic LINES historical customer display

The CP97D batch was independently confirmed: baseline GitHub Actions run 51968848320 SUCCESS with 1598/1598 regression and build PASS; PostgreSQL run 51968848324 all 3 jobs SUCCESS. Prior overlay statements marked pending refer to earlier handoff, not final CP97D status.

New bounded delta: CONSOLIDATED analytic `layout=LINES` now appends `Nasabah (snapshot)`, sourced from historical `transaction.customer_label`, to every per-denomination row. Shared ALL report output and CONSOLIDATED aggregate columns are unchanged. Added a focused regression for column/row alignment, historical labels, unchanged aggregate shape, source-change fingerprint, and XLSX literal contents. New CP97E CI is pending. Formal SINTA UAT still `NOT_RUN`; precise full layout/column parity is NOT claimed. Existing frozen Classic component unchanged.

## CP97F — Search drilldown consistency

CP97F verified source be14b01e0642f4a47ccb7c19830881a48f0d94ba: baseline 51972057638 SUCCESS (1601/1601 regression, build PASS); PostgreSQL 51972057601 SUCCESS. Searched CONSOLIDATED drilldown alone projects historical customer_label; client verifies name/receipt match. Existing SQL/domain equivalence regression passes. No formal UAT, browser QA or full recap parity claim. CP92 blocked; Production/Commercial HOLD.
