# DEV 0.99.43 — Inventory & Cash Workspace UX

Cumulative checkpoint from 0.99.42, synthetic sandbox only. Windows QA deferred; no release acceptance.

## Implemented
- Scoped stock/cash layout, consistent active tabs and compact KPI, numeric nonbreaking table values, consistent filter grids, 44px controls, stock position numeric alignment, cash row actions and opening upload layout. Financial calculations, API and permissions unchanged.
- Cash history state is keyed by committed tab; clicking active cash or stock tab is a no-op. Cash filters/history no longer reset at the initiation of a potentially rejected transition. Cash history filters start fresh after a successful tab transition (not persisted by tab). Invalid stock history date range shows correction rather than an empty table; invalid cash history has explanatory feedback.
- Count entry on mobile uses stacked rows with recorded physical and reservation values and full-width actual input. Historical tables still use horizontal scrolling. Existing validations and navigation guards retained.

## Evidence
- npm test: 524/524, zero failed/skipped, log `test-results-dev9943.txt`. No new unit tests. All prior tests retained.
- TypeScript parser: 87/87 app JSX/TS/TSX, not a build or typecheck, log `syntax-results-dev9943.txt`.
- Actual CSS with representative synthetic markup in Chromium: 10 tab fixtures x six viewports = 60, 30 customer and 6 shared UI regression checks. All passed. Initial grid overflow and mobile count input offscreen resolved; legacy table minimum width required a scoped override. Logs `visual-fixture-dev9943.txt`, `visual-customer-regression-dev9943.txt`, `visual-shared-regression-dev9943.txt`. Reproduce using `python scripts/visual-operational9943.py --out fixture9943` with Python Playwright and Chromium. Fixtures do not mount React or exercise API; mock data deliberately includes very large nominal for layout testing. Fixture controls and labels are representative, not complete screens.
- One prepared browser check DEV9943 for active cash tab state, invalid stock date range and no writes; not run. Cumulative target 785 = 524 local + 212 browser + 7 rich + 42 PG.

## Remaining
Production build, browser application, PostgreSQL, formal UAT, independent audit not verified. Specialized financial dialogs still use shared editor; no full redesign. Cash tab state is reset on successful tab change; URL persistence for stock/cash filters remains pending. Wide historical tables still scroll. No changes to dependencies, database, API, financial engine or authorization. Next focus: administration workspace and compliance, then reporting and consolidated UX review.
