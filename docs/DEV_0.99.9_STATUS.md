# DEV 0.99.9 — Consolidated detail & underlying checklist accuracy

Source: DEV 0.99.8 checkpoint. Fully verified Windows baseline remains DEV 0.99.5 (526/526); cumulative Windows QA requested by user, not run on 0.99.6–0.99.9. Synthetic only.

## Manual-driven delta audit
Reopened original SINTA 211-page manual (PDF `1793948927356_d0537f8a4564.pdf`) pp144–147, 170–174, 112–119. These excerpts document workflow and fields; no live SINTA session or official rules were revalidated. Compared with current source, PRD post-audit and prior context register. See `REPORT_GAP_DEV_0.99.9.md` for residual gaps. No formal parity status promoted.

| Actual change | Source and boundaries |
|---|---|
| Consolidated analytical layout `LINES` | `report15.mjs`, `operations.mjs`, `report-detail.mjs`: existing 18-column detail structure including CIF, direction, branch/loket, rate, volume, subtotal, time of draft creation and maker ID; no additional PII, no customer-name search, no final profit. Only Manager/Admin can request this layout. Existing Owner aggregate-only gate preserved. |
| Shared filters and arithmetic | Existing currency filter still selects whole transactions that contain the currency; all their lines remain visible. Subtotal sums reconcile to submitted IDR; realized totals remain transaction-level metrics. Same receipt, branch, location, date and status filters as aggregate. No aggregation of mixed FC. |
| Snapshot and export | Existing internal CSV/XLSX/HTML/PDF path reused; snapshot keeps exact rows/filter/hash. New layout participates in fingerprint; stale save rejected. No group drilldown on line layout. Existing immutable snapshots unchanged. PDF remains subject to existing 500 rows / 18 columns restriction. |
| Scoped native read | `sql-report71.mjs` routes only the new line layout through scoped transaction/customer projection and domain computation; existing SQL-native aggregate path preserved. Not a new SQL-native line aggregation or load-test claim. |
| Underlying checklist | All three views now include only active non-draft transactions with `COMPLETE_DEMO`; excluded normal, incomplete, archived/rejected/cancelled. Metrics use the same eligible population. Explicit warning that business date is not upload date and no actual underlying transaction file exists. No fabricated file, identity, upload timestamp or uploader. Compliance-only report and export block retained. Historical snapshots are not rewritten. |
| UI | Report layout selector restricted to Manager/Admin; changes invalidate current preview; report/view/reset clears layout. Underlying warning visible even before preview. Actual React/browser render pending. |

## Verification
- Seven additional local tests: reconciliation, permissions/invalid layout, whole transaction currency filtering, empty periods, snapshot immutability, stale preview, scoped SQL adapter test double parity, checklist eligibility, export denial. No prior tests removed. First full run 354/355: previous denomination drilldown fixture has no filter object; guarded optional access and reran unchanged test suite. First-run log retained. Final result: 355/355 PASS, zero failures/skips/cancellations/todo; all 348 prior named tests retained. See `test-results-dev999.txt`.
- JSX parser 8/8; browser and PostgreSQL test runner syntax PASS. Parser not semantic typecheck. Two browser scenarios added (NOT_RUN); existing PostgreSQL DEV71 test extended with actual native vs domain line preview (NOT_RUN). PG test count unchanged.
- Cumulative target 568 = 355 + 165 + 7 + 41. No current Next.js build, full TypeScript, browser E2E, real PostgreSQL, backup/restore or scale results. No schema/dependency/financial-write-engine changes. Existing aggregate SQL queries unchanged. Release gate checks strict exact counts; no formal UAT status changed.
- No expanded role grants, regulator export or production policy. D-01–20 remain OPEN; 218 formal UAT NOT_RUN; prior 188-step register unchanged.
