# DEV 0.99.77 — Inventory, Cash & Exchange Rate Workspace Polish

Baseline: exact DEV 0.99.76 ZIP; historical 0.99.73 Windows QA 999/999 PASS, not acceptance for this release.

## Changes
- Rate overview replaces ambiguous first USD buy/sell quote with counts of active/inactive denominations, currencies and branches in the loaded master. Actual rate quotes remain in per-denomination tables/board; no prices or formulas changed.
- Compact responsive metric bands for stock, cash and rate. Blocked/unavailable stock/cash summaries use a dash; loaded zero remains zero. Cash shift and reconciliation counts require corresponding arrays.
- Cash/stock chain summary separates matched, no history, partial, mismatch and unexpected status; highlights mismatches without auto-correction. Existing filters and detailed tables retained.
- Bulk stock launcher separated from directory filters. Batch count and action hierarchy improved for stock and rate editors. Existing confirmation, retry, validation, API and permission logic retained.
- Fixed inherited version drift: package was 0.99.76 but src/version.mjs still 0.99.75. Both now 0.99.77; regression checks equality. Release gate target 730+239+7+42=1018.

## Verification
- Local npm test: 730/730, zero failed/skipped/cancelled/todo (+5 tests). Six changed JSX files parsed without syntax errors using TypeScript parser; not a typecheck.
- Chromium HTML/CSS representative fixture: 24/24 combinations (rates, stock, cash, batch × 375/600/768/900/1366/1680 px). Checked document and selected component overflow. Fixture uses synthetic content and actual stylesheet, not rendered Next/React application. No visual acceptance or WCAG claim.
- Full-stack build, full typecheck, browser QA, PostgreSQL and formal UAT NOT RUN on 0.99.77. No new dependency, schema, API, financial engine, routing or authorization changes. Transfer and cash shift mutations retain earlier behavior; their complete interaction redesign not performed.

Next: reporting & monitoring polish, then administration/compliance, final accessibility and cumulative Windows QA. Formal UAT remains 0/218.
