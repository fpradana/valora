# VALORA BETA 0.1 — RC Preparation 8 (build 0.99.110)

Baseline: cumulative RC109 source. Stable full-stack runtime baseline remains DEV 0.99.99 (1,160/1,160, per previous QA review). User requested postponement of Windows QA until candidate complete.

## Changes
- Customer eligibility filter for Admin, Manager, Compliance: SELECTABLE_DEMO (active CIF) or ARCHIVED, intersected with other filters. UI coordinates archive status. This is only the existing customer-selection guard, not a legal/risk decision, not a guarantee of transaction success. Excluded from navigation URL; SQL scoped fallback and export respect filter.
- Optional explicit PROFILE_DEMO XLSX export for Manager/Admin, preserving basic five-column contract. Exports only allowlisted approved KYC profile fields: nationality, occupation, region, synthetic contact/address, postal code, birth date/place and gender. Rows include profile approval status, operational CIF status and simulation marker. Raw identity/tax/registration references, pending changes, screening/case notes excluded. Limit 50,000 rows; XLSX writer uses inline strings, not formula cells. UI prompts confirmation; only synthetic data permitted.
- Read-only CIF merge comparison expanded to approved contact/address, birth place, gender, postal code and identity expiry. Existing maker-checker/archive-source/immutable historic refs retained. Choosing individual values to transfer remains open: needs separate KYC approval semantics; no silent copying. Worklist Review not changed in this batch.
- No schema, dependency, transaction-engine or hosting change.

## Evidence
- Targeted Node test run: 186/186 pass, 0 fail/skipped/cancelled/todo. Includes 5 new tests and selected beta, directory, KYC, compliance, release-gate regressions.
- Node syntax checks: modified domain/export and browser/PG scripts pass. TypeScript JSX parser: 3/3 pass (not full typecheck).
- One additional browser acceptance case. Existing RC109 PG integration case extended to test new eligibility/export; case count unchanged. Neither executed here.
- Cumulative expected totals: unit 905, browser 256, rich 7, PG 48, security 16 = 1,232. Targets only. Full regression, production build, full TypeScript, PostgreSQL and Playwright not run.
- Retained manual extracts 04-024, 04-025, 04-030 updated in triage. No claim of full feature parity or official workbook compatibility. Formal UAT remains pending.

Next: complete review worklist and other remaining operational acceptance, including safe merge field selection via approved KYC workflow; final UI, distribution and cumulative QA. Public hosting not configured; synthetic only.
