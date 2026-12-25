# DEV 0.76 — Scoped report search and operator profile
Cumulative internal checkpoint from DEV 0.75. Windows QA baseline remains DEV 0.50. SIMULATION_ONLY.

## Implemented
- Analytical reports: exact branch/location scope for eligible transaction reports and current UKA stock; case-insensitive partial invoice reference search for transaction reports. Branch required unless already assigned by role. Branch-scoped CIF lookup is kept separate from location-scoped transactions. No change to eligible transaction lifecycle, report calculation or regulatory policy. Preview, snapshot fingerprint, drilldown and PDF/HTML include the filters. UI includes location dropdown and receipt field; changing branch/report/view clears relevant filters. Query-double verifies domain equivalence; actual PostgreSQL not run. Receipt filtering is JS on scoped results, not SQL text search.
- Admin operator display name edit: explicit synthetic marker, non-admin target in same tenant, reason, version check, audit previous/new display name, idempotency, no assignment/credential or session changes. No schema migration; canonical account profile version persists via existing record codec; typed projection keeps existing name field. Existing active sessions read current name on subsequent authentication.
- Added two local tests and one actual PostgreSQL integration scenario (not run), two UAT rows, six register entries with new evidence. Formal parity and UAT unchanged.

## Evidence
257/257 Node tests PASS after version bump; eight JSX files parse; rich seed 102 transactions, 44 shifts, 97 ledger entries; debit/credit 462798500. No dependency or migration added. Next build, full TypeScript, browser, PostgreSQL actual, independent security assessment and UAT NOT_RUN. No new browser automation scenario; UAT steps provided.

## Outstanding
Full field-by-field SINTA verification, final invoice policy and representative master lifecycle, complete KYC eligibility and CIF merge policy, broader organization/master lifecycle, all report field/column mapping, SQL aggregation and canonical relational writes, HTTP PostgreSQL load testing, independent security review, global UI/UX and accessibility/browser QA. No production or financial policy gates opened. Not requesting user QA yet.
