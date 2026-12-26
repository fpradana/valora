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

## CP97G + CP98 — browser engineering QA and operational report UX

Base `62c97ea82e62a859739b367f1752ef877b83f5ab`; tested implementation `869dc5b4aa6a96ace96f045f5be8c0a723249118`. CP97F source `be14b01e0642f4a47ccb7c19830881a48f0d94ba` had 1601/1601 and baseline CI 51972057638 / PostgreSQL CI 51972057601 SUCCESS. New full batch gates pending push.

### Confirmed defects and bounded fixes

- Classic actually mounted `ClassicModule17.ReportWorkspace`, contrary to prior handoff. Initial desktop browser run confirmed CONSOLIDATED search absent. Active controller now mounts the shared report workspace with a Classic-only report presentation preserving the original vertical layout, classic controls and distinct Purity/Aura layouts. The shared feature guard initially rejected Classic; the explicit report-only fallback resolves that error. Frozen `app/classic` and static demo remain untouched. The CP25 routing assertion is updated to require the newly migrated active report binding while preserving other frozen bindings and hash tests.
- The mobile report catalog occupied a long scroll before filters even after selection. At <=767px, selecting a report collapses the existing catalog, which can be reopened. Desktop behavior remains intact. Browser assertion verifies collapse on all three editions. No changes to report calculations, matching, scope, snapshots or permissions.
- Runner corrections: default daily selection is the empty value (effective DAY); Aura's decorative exclamation mark is excluded from the semantic error assertion by verifying the visible message, aria-invalid and aria-describedby linkage. Legitimate expectations remain enforced. Waits attach rejection handling to avoid unhandled promise termination.

### Browser evidence — final candidate, synthetic rich JSON (102 transactions)

Playwright Chromium, actual active editions, loopback-only Next webpack dev server. A synthetic customer master was renamed to `Renamed Synthetic CP98` while historical labels remained `Ayu Demo`; one active non-USD transaction (`BNS-DEMO-000268`) had its USD reference removed in the disposable fixture. No application accounting state altered by remediation.

| Edition | Desktop 1366x900 | Mobile 390x844 | Extra role/state checks |
|---|---:|---:|---:|
| Classic | 10/10 PASS | 10/10 PASS | 6/6 PASS |
| Purity | 10/10 PASS | 10/10 PASS | 6/6 PASS |
| Aura | 10/10 PASS | 10/10 PASS | 6/6 PASS |

60/60 report workflows, 18/18 additional role/state checks, zero page errors in both final suites. Foreign tenant receipt search independently PASS (zero transactions). Checked real UI and server responses for historical name and receipt, aggregate and LINES, group pagination, SUMMARY drilldown for DAY/WEEK/MONTH, snapshot hash and save, stale hash HTTP 409, Manager cross-branch HTTP 403, Admin TGR LINES, Owner LINES HTTP 403, date/direction/reset, visible applied search, invalid filter, disabled loading controls, empty state and renamed-master exclusion. PDF/XLSX actual downloads: 18 each (ALL, CONSOLIDATED, SUMMARY across six combinations). All 18 XLSX sheets parsed with `readSheet` and compared cell-for-cell to immutable snapshot rows, with exact sheet names. All 18 one-page PDFs rendered with `pdftoppm` and visually inspected using contact sheet and full-size samples. ALL and CONSOLIDATED each have 19 columns; SUMMARY monthly has 12, with missing reference explicitly `Tidak tersedia`. Daily 15 rows, weekly 3, monthly 1; all 42 JKT transactions; one missing-reference group at each granularity. Report viewport document/field width assertions PASS at both sizes.

| Historical ID | Browser support in this sprint | Remaining limit |
|---|---|---|
| 18-140 | PASS historical name/receipt and ALL preview | Exact SINTA full column order NOT_RUN |
| 18-141 | PASS search and applied filter visibility | ALL-specific date/direction/reset manual sequence NOT_RUN |
| 18-142 | PASS ALL XLSX cell-for-cell snapshot | Exact manual format NOT_RUN |
| 18-143 | PASS 19-column ALL rendered PDF | Formal print acceptance NOT_RUN |
| 19-144 | PASS CONSOLIDATED aggregate/LINES search, historical name | Exact manual column set NOT_RUN |
| 19-145 | PASS layout and search filters; branch scope verified | Exact consolidation date/direction/reset manual sequence NOT_RUN |
| 19-146 | PASS Transaksi Konsolidasi sheet and exact snapshot cells | Exact manual column set NOT_RUN |
| 19-147 | PASS rendered 19-column consolidated PDF | Formal print acceptance NOT_RUN |
| 20-148 | PASS day/week/month recap, recorded USD and missing reference | Exact SINTA format NOT_RUN |
| 20-149 | PASS date field input applied | Calendar month navigation NOT_RUN |
| 20-150 | PASS date end and applied period | Calendar month navigation NOT_RUN |
| 20-151 | PASS direction/date filters and reset | Formal manual acceptance NOT_RUN |
| 20-152 | PASS SUMMARY XLSX cell-for-cell | Exact SINTA format NOT_RUN |
| 20-153 | PASS monthly PDF actual rendering and parameters | Formal print acceptance NOT_RUN |
| 20-154 | PASS SUMMARY group detail; consolidated pagination | Exact period detail layout NOT_RUN |
| 20-155 | PASS opening transaction detail from filtered report; historical/current names visible in sample | BLOCKED report back restoration: detail offers Kembali ke jurnal, browser Back did not return a usable search field within 15s. Full origin/route and filter restoration needs a separately scoped navigation contract. |

Formal UAT remains NOT_RUN for every historical record. Browser QA is supporting evidence only. Explicit report return flow remains unresolved; no change to the frozen Classic detail or routing/history contract. Deliberate full-page screenshot capture may show sticky nav at the captured scroll position. No broad visual redesign or policy change. Multi-page PDF stress, actual PostgreSQL on this checkpoint, full browser matrix for other roles, and formal acceptance NOT_RUN.

### Reproduction and evidence

- `scripts/qa-cp98-reports.mjs` requires loopback `VALORA_QA_URL`, output `VALORA_QA_OUT`, synthetic login `VALORA_QA_PASSWORD`. Seed a fresh disposable JSON store with `scripts/seed-demo.mjs --rich`; prepare synthetic rename and one absent USD reference as above. Set `VALORA_QA_RECEIPT` and `VALORA_QA_DATE` for the matching first day if using a different seed date. Default browser run covers six Manager combinations; `VALORA_QA_SCOPE=extras` covers Admin/Owner and Manager UI state. `VALORA_QA_THEMES` optionally selects a subset. Poppler `pdftoppm` required for rendered export evidence. Turbopack could not resolve the local junction to existing dependencies in the disposable worktree; `next dev --webpack --hostname 127.0.0.1 --port 3198` recovered without dependency/config changes.
- `D:/AI/Sandbox/cp98-evidence-complete/results.json`, `pdf-contact-sheet.png`, per-combination PNG/PDF/XLSX files; `D:/AI/Sandbox/cp98-evidence-extras-final/results.json` and PNGs; `D:/AI/Sandbox/cp98-evidence-complete/back-and-tenant.json` (one PASS, one BLOCKED with exact locator timeout). Earlier runs retained under `cp98-evidence`, `cp98-evidence-final`, `cp98-evidence-verified`, `cp98-evidence-extras`.
- Targeted 56/56 PASS via `node --test --test-reporter=tap tests/cp97d-consolidated-search.test.mjs tests/beta-all-report129.test.mjs tests/backlog78.test.mjs tests/report-drilldown53.test.mjs tests/report-gap999.test.mjs tests/cp95a-report-usd-parameter.test.mjs tests/cp95b-report-card-layout.test.mjs tests/cp96-xlsx-literal.test.mjs tests/cp97-parity-overlay.test.mjs tests/theme-isolation.test.mjs tests/theme-consolidation.test.mjs tests/v20-classic-entrypoints.test.mjs`. `npm run qa:syntax` 853/853 PASS (final source); `tsc --noEmit --incremental false` PASS. Updated overlay regression separately 2/2 PASS. Raw logs `D:/AI/Sandbox/cp98-targeted.tap`, `cp98-syntax-final.log`, `cp98-tsc.log`, `cp98-complete.log`, `cp98-extras-final.log`.

CP92 policy-blocked, Production/Commercial HOLD. No main merge or release.
