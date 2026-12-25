# DEV 0.99.50 — Underlying Directory & Preview Integrity

Baseline: DEV 0.99.49 final ZIP. Synthetic-only checkpoint. FR-25 focused source review against SINTA printed pages 170–174 and PRD v0.2 (FR-25). No change to historical 188-step/218-UAT classification. Source review only, not an assertion of feature parity.

## Changes
- Directory validator binds response pagination to requested page/limit and checks row counts, required metadata, uniqueness, document type, synthetic file metadata, workflow, direction, upload date in WIB and text search. Unexpected row keys (including content) fail closed. Server remains authority for role and scope; client checks are not an authorization boundary.
- Applied vs draft filters distinguished, keyboard submission, reset, explicit empty/no-results and page-out-of-range recovery. GET retry only; no automated preview POST.
- Audited preview must match selected metadata, transaction and CIF, exact byte length and SHA-256 computed with Web Crypto before displaying inert text. A rejected preview may still have a legitimate server audit event; retry is an explicit audited POST. Secure browser context required (localhost or HTTPS).
- Five-step trace in FR25_UNDERLYING_ACCEPTANCE_DEV_0.99.50.csv. Export to Excel/PDF for the underlying document directory is not implemented. Existing checklist report stays distinct. Real documents, official export, verification of actual identity and storage vault remain blocked.

## Evidence
- npm test: 557/557, 0 failures, 0 skipped, 6 new local tests (actual submitted synthetic transaction, malformed metadata/pagination, WIB scope/filter, page recovery, tampered content, scoped read cancellation).
- App syntax: see syntax-results-dev9950.txt. Browser script syntax checked. Added one Playwright scenario for directory response/retry/filter; not executed.
- Target cumulative QA: 826 (557 local, 220 browser, 7 rich, 42 PG). Production build, runtime browser, PostgreSQL, formal UAT and independent security audit not run. No dependency, schema, API, business logic, access policy or financial engine change. No new visual fixture.
- No native routing or URL persistence changes in this increment. Directory filters not persisted after leaving the page. Client checks do not prove real document authenticity or regulatory compliance.
