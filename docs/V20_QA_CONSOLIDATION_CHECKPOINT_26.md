# VALORA V2.0 — ChatGPT checkpoint 26
Incremental from CP25. Build identity 0.99.139-ui.22 retained. No server API, database, RBAC policy, financial algorithms, frozen Classic source, or CSS changes.

## Iteration 75 — Dedicated form server-error recovery
- CustomerRegister now maps exact unambiguous FIELD_REQUIRED/422 responses to field errors and validation summary. AdminCreate adds endpoint-specific mappings for duplicate codes, usernames and rates, invalid specific fields, and unavailable branch/location; unknown or ambiguous errors remain form-level.
- Deferred focus waits until busy/saving clears; changes clear server errors. Uncertain operation outcomes remain locked, with existing identical-key retry. Actual domain rejection tests verify no CIF/branch was created.

## Iteration 76 — Browser scenario migration
- Updated seven existing cases in qa-browser.mjs: branch/location creation and zero-balance verification, registration whitespace and required markers, actual backend rejection, keyboard registration entry/return, account role/scope dependency, dirty registration cancellation/navigation/revert, and admin modal keyboard containment.
- Backend rejection case intercepts a legitimate synthetic QA request and replaces its label with an invalid 81-character value, allowing the real isolated server to reject it. It verifies inline error and unchanged customer register. Native modal keyboard test now targets existing account profile editing. Transaction wizard registration intentionally remains a modal. Browser scenarios are source changes only, not observed execution results.

## Iteration 77 — Regression and release evidence
- Five new tests. Related regression 76/76, syntax 685/685. Full suite ran in three disjoint Node shards: 391/391, 397/397, 430/430; all exit 0; total 1218/1218, zero failures/skips/cancellations. Release-gate expected unit inventory updated to 1218. Browser target unchanged (seven existing cases migrated, not added).
- Full release gate single-run, Next build, Playwright, PostgreSQL, rendered visual comparison and UAT are NOT RUN. No new Figma context. No claim of runtime readiness or visual parity. Further browser scenario audit and rendered acceptance remain required.

Evidence: docs/checkpoint-v20-26-evidence/.
