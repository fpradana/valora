# DEV 0.99.44 — Administration Workspace UX

Cumulative checkpoint from 0.99.43. Synthetic sandbox only; no release acceptance.

## Implemented
- Scoped administration layout for accounts, branches/locations, currency master, configuration, invoice, document types, legal and bank profiles, administration history and command reconciliation. Compact neutral KPI, responsive tab grid, aligned filters, 44px controls, account action dropdowns, simpler profile groups and configuration values, constrained invoice preview. Existing action labels and API permissions retained.
- Active admin tab click is a no-op. Admin component is keyed by committed section so filters reset only upon successful section change, not on click or rejected navigation. State is not persisted per tab or URL.
- LegalBank uses shared cancellable GET reader and basic shape, policy, version and bank metadata validation. Initial read or failed refresh no longer renders empty/default edit surfaces. Profile edits refresh via GET; acknowledged POST returns without waiting for the read to complete, so refresh failure does not replay a mutation. Retry is explicit GET only. Bank/profile payload and authority unchanged.

## Evidence
- 527/527 local tests, zero fail/skip, including 3 new legal read tests; `test-results-dev9944.txt`.
- 87/87 app JSX/TS/TSX parser checks; `syntax-results-dev9944.txt`. Not a typecheck/build.
- 42 representative Chromium layout checks (7 tabs x 6 viewports) and 6 shared UI regression checks, all passed. Logs `visual-fixture-dev9944.txt`, `visual-shared-regression-dev9944.txt`. Reproduce using `python scripts/visual-admin9944.py --out fixture9944` with Python Playwright + Chromium. Representative HTML with actual CSS, not mounted React, not full application QA. Reviewed accounts desktop and legal mobile screenshots.
- One prepared browser scenario DEV9944: active tab retains filter, malformed legal response hides editing, GET retry restores edit controls and no writes. Not run. Cumulative target 789 = 527 unit/HTTP + 213 browser + 7 rich + 42 PG.

## Remaining
Production build, browser application, PostgreSQL, formal UAT and independent audit not verified. Wide tables still horizontally scroll. Special admin editors retain shared dialog; admin mutation recovery not global; legal refresh resets local legal/history controls and does not retain stale content. No new dependency, SQL migration, API, financial calculation or authorization changes. Next: Compliance Workspace then Reports and consolidated UX/SINTA/PRD re-audit.
