# DEV 0.40 — Enterprise Product Consolidation

Baseline exact DEV 0.32 ZIP, Windows QA 2026-12-05T12-37-36-641Z summary PASS, 196 backend + 144 browser + 19 PG = 359/359. DEV33–40 are implementation workstreams in a single cumulative source tree, not independently released/tested versions. No paid tools or dependencies added. Existing migration set 0001–0014 and 38 typed projections retained. Sandbox only; do not process real transactions or PII.

| Workstream | Actual change | Evidence / limits |
|---|---|---|
| 33 BNS/BNB | Teller-scoped `transactions/stock-advisory` joins active rates to scoped stock. Wizard read-only refresh, available currency count and rate/stock table. Warn on payment allocation reset when FX lines edited; previous step disabled during operation. | 1 local unit test; BNS browser regression extended. No reservation or new payment methods. |
| 34 KYC/CIF | Registration date range WIB; exclude unknown dates when filtered; same scope for export; KYC identity expiry advisory. | 2 local tests; scoped SQL fallback for date filter preserves JS semantics; UI filter browser prepared. No official KYC decisions. |
| 35 Company | Optional paired synthetic coordinates, ranges, version/legacy preservation, clear both values. | 1 local test incl. state-codec/projection; existing browser company scenario extended. No map, official location verification or real details. |
| 36 Cash and inventory | Branch-aware cash reconciliation/movement/shift resolution; ambiguous location fails closed. New UI reconciliation supplies expected balance and branch; legacy request may omit expected balance. Physical count uses exact branch and location, history filter. | 2 local tests; no automatic correction or reversal. Legacy shift/cash rules otherwise unchanged. |
| 37 Reports | Extended/analytic case filter direction uses linked scoped transaction independently of case date; exact one-pass consolidation/summary accumulation. | 2 local tests. Ringkas v2 untouched; official formats, HPP, regulatory definitions still blocked. |
| 38 SQL reads | Cash reconciliation uses scoped canonical SQL and JS date/status/order/pagination on those scoped rows only. | 1 mocked SQL/local equality test, new actual PG integration prepared. Not full SQL LIMIT/OFFSET on reconciliation; writes still existing adapter, no canonical relational conversion. |
| 39 UX | Dialog viewport max-height, scrollable table keyboard focus, responsive filters, improved secondary text, larger admin action controls, reduced motion support. | JSX syntax PASS; rendering/visual accessibility pending. Full-header sort unchanged. |
| 40 QA | Version 0.40.0, dynamic migration log, 188-row delta register, UAT 155 scenarios, QA-only path. | 205/205 backend/unit PASS. 146 browser scenarios expected (139 standard + 7 rich), 20 PostgreSQL tests prepared but all skipped locally. |

## Evidence
- `test-results-dev40.txt`: local actual 205/205 PASS, including all 196 prior tests. `syntax-results-dev40.txt`: JSX transpilation and Node JS parse checks (not full typecheck).
- `seed-validation-dev40.txt`: rich synthetic seed 102 transactions, 15 business days, 44 shifts, 97 ledger entries, debit=credit Rp462798500. `postgres-test-status-dev40.txt`: all 20 PG integration skipped without configured isolated local PG.
- Browser additions: registration period/export, reconciliation status/native read. Existing BNS wizard and company profile cases strengthened, no old assertions removed. Actual browser, Next production build, full TypeScript, PG integration/scale NOT_RUN here. Same 10,000 drafts +120 completed mixed workload benchmark retained, not rerun.
- Manual text pp67–78 (including pp71–72) and pp19–30 reviewed; partial BNB chapter text inspected. Other entries updated from existing source/register. 16 targeted parity entries documented; formal UAT still NOT_RUN and classifications unchanged (18 AVAILABLE_SIM, 23 DIFFERENT_CONTROL, 114 PARTIAL, 33 POLICY_BLOCKED). Not a full 211-page field-by-field audit. No visual screenshot sweep of 151 baseline images. No independent security audit, regulatory signoff or production release.

## Windows QA only
Fresh extraction; `npm.cmd install`; `npm.cmd pkg get version` -> 0.40.0; `RUN_PG_ALL_QA.cmd` once. No app database setup, seed or server startup needed. QA creates and drops disposable DBs. Target 371 tests (205+146+20), build/typecheck/integrity/mixed benchmark PASS. For interactive development use SETUP_POSTGRES.cmd then seed:rich, db:integrity, dev separately. Do not upload passwords, `.env.local`, or private backup data.
