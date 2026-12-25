# DEV 0.83 — responsive navigation and remote table recovery
Baseline DEV 0.82; last verified Windows baseline DEV 0.50. SIMULATION_ONLY.

## Implemented
- Mobile navigation at width <=900px has a labeled modal interaction boundary, explicit close target, backdrop, keyboard focus containment, Escape, scroll lock and background inertness. Focus returns to the opener on dismissal; resizing to desktop releases the lock. Desktop navigation and role visibility are unchanged.
- Shared remote tables retain recovery controls on an empty but nonzero-total page (e.g. data changes between requests). The displayed range uses actual visible rows; an out-of-range page has a first-page action, not a misleading empty-filter result or inverted range. No server pagination contract changes.
- One standard browser scenario added for the actual application; NOT_RUN. An isolated component fixture uses the actual stylesheet and navigation module in Chromium (Python Playwright, no network): 375/768/900px keyboard focus, Escape, background inert, scroll restoration, target size, backdrop, navigation dismissal, desktop resize all PASS. Fixture markup is not React/Next output, and this is not full application UI/UAT.

## Evidence and limitations
- 270/270 Node regression tests, zero failures/skips. Eight JSX files transpiled without syntax errors. Rich seed invariants PASS: 102 transactions, 44 shifts, 97 ledger entries, debit=credit=462798500. See logs.
- Two UAT rows added, both NOT_RUN. Parity register and ranked backlog carry forward without formal promotions; mobile/table improvements are VALORA extensions, not proof of exact SINTA parity.
- No schema, dependency, permission, financial engine, or production gate changes. Build, full TypeScript, actual Next/React browser, PG integration/HTTP load, full visual and accessibility QA, canonical cutover, field-by-field SINTA audit, and UAT remain open.
- Recommendation: perform one cumulative Windows QA at a stable checkpoint before further high-risk schema or financial write changes. Existing large local suite and isolated Chromium fixture do not establish correctness of the actual deployment.
