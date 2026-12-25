# DEV 0.50 — Targeted product consolidation

Baseline: DEV 0.40 Windows QA 371/371 (205 backend, 146 browser, 20 PG). This is a cumulative release, not ten individually built/tested versions. Scope is a targeted subset of the proposed DEV 0.41–0.50 roadmap. No new dependency, migration, regulatory policy, or production access. Synthetic simulation only.

## Implemented
- BNS/BNB: multiple synthetic TKM indicators (1–10, validated before mutation, duplicates removed, legacy single-field request compatible). Draft reopen retains values; existing review and document gates stay intact. No official indicator taxonomy or filing. Reset customer inspection when choosing another CIF. Disable adding more denomination rows if every rate already used or cap 30 reached. Stock dialog numeric formatting and right-aligned close.
- CIF: nationality and occupation filters use approved KYC profile, not pending proposal; optional substring case-insensitive filter, capped at 80 characters. Directory and exports share filter. Scoped PostgreSQL fallback reads permitted customers and only two profile fields, using bound parameters; full SQL pagination for new profile filters not implemented. Separate customer action toolbar from search.
- Company: grouped identity, location/address, contact and licensing references/dates; no metadata/schema change.
- Cash: five tabs (position, movements, shifts, reconciliation, pending cash). Add branch labels, movement reason/time/balance before, closing time, and retain zero closing balance. Pending cash read adds branch. Existing write controls unchanged; all initial data still loaded as in baseline.
- Register: seven targeted entries with acceptance criteria; original classifications retained. 160 UAT scenarios, formal status NOT_RUN. No full manual audit, no independent security review.

## Verification
- 209/209 backend/unit tests executed PASS (205 baseline + four new tests).
- 8 JSX transpile checks and JS syntax checks PASS; full TypeScript and build NOT_RUN.
- Rich seed generated in isolated JSON directory: 102 transactions, 44 shifts, 97 ledger entries, debit/credit 462798500, invariant PASS.
- 146 browser scenarios expected (existing two scenarios extended, no count increase), NOT_RUN locally.
- 20 PG integration scenarios (existing DEV16 extended for real native profile query and export); skipped locally because PG test URL absent. Real PostgreSQL, browser, production build, full TypeScript and scale benchmark pending.
- No claim of full SINTA parity: 18 available, 23 alternative, 114 partial, 33 policy-blocked inherited from DEV40. 7 delta rows document changes, not formal closure. Remaining roadmap: BNS/BNB full workflows, KYC/compliance field coverage, company configuration, reports, relational canonical storage, independent security, full visual audit and UAT.

## QA only (Windows)
Fresh extraction. `npm.cmd install`; `npm.cmd pkg get version` (0.50.0); `.\RUN_PG_ALL_QA.cmd`. No development database or seed required. Expected count 209 + 146 + 20 = 375. Send QA_RESULTS ZIP, both SUMMARY.json files, postgres.log, pg-scale.log. Never send real data, credentials or .env.local.
