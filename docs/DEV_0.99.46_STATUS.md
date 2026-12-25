# DEV 0.99.46 — Report Workspace UX

Cumulative source checkpoint from DEV 0.99.45. Synthetic sandbox only. No new dependencies, migration, API contract, financial calculations, or authorization changes.

## Implementation
- Compact catalog for existing 14 report definitions (only definitions permitted for current account appear). Search by label/code, explicit no-result state and reset, collapsible catalog with active label preserved. Default remains expanded for discoverability and compatibility.
- Selecting current report is a no-op instead of discarding its preview. Changing report still resets relevant parameters using existing contracts. Editing/resetting parameters clears the previous preview and saved message.
- Explicit idle, preview and stored snapshot presentation. Empty report rows show parameter-specific feedback; creation and export remain explicit user actions. Report filters use responsive grid; export controls grouped and disabled during operations or blocked read. Official reporting remains blocked, export policy unchanged, PDF limit 500 rows retained and explained.
- Snapshot history search by label/code, type filter, count and reset; filters act locally on already-authorized collection, not URL or a new API. Snapshot remains immutable. Separate catalog and history search state. No automatic POST or export.
- Shared UI styling scoped to report workspace, compact icons and controls, readable metadata and nominal display, responsive catalog/action groups.

## Verification
- `npm test`: 534/534 PASS, zero failed/skipped, 531 retained + 3 new tests for scoped catalog, combined snapshot filtering, and preview/save/export eligibility including 500-row PDF limit and read-blocked state.
- TypeScript parser: 87/87 application JSX/TSX/TS files, no parse errors. `node --check` report helper and browser runner passed. Not a production build or full typecheck.
- Chromium representative markup with actual public/valora.css: 36/36 new fixtures (idle, preview, snapshot, blocked underlying export, search empty, collapsed catalog × 375/600/768/900/1366/1680). 6/6 shared UI regression checks passed. Screenshots not live Next/React render. Wide tables use horizontal scrolling.
- One browser scenario prepared (current-report preview preservation, catalog collapse, search/reset, history filtering, no writes); not run. Target cumulative QA: 798 = 534 local + 215 browser + 7 rich + 42 PG. Last fully verified Windows baseline remains DEV 0.99.5.

## Limitations and decisions
- Report generation remains explicit because it can be expensive, and save/export are audited operations. Catalog defaults open; collapse and history filters are local state, not persisted across refresh. History still loads entire authorized collection. Drilldown and underlying directory retain existing behavior; no new monitoring redesign. No official report submission, legal certification, or reconciliation claimed.
- Existing shared workspace shell/native router transition gaps, legacy CSS consolidation, custom editor redesign, production build, actual browser tests, PostgreSQL integration, formal UAT and independent security audit remain pending. Next: consolidated UX audit, then feature parity and PRD traceability against exact source documents.
