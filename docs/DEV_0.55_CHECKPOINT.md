# DEV 0.55 — Cumulative Workflow & Reporting Checkpoint

Verified baseline: DEV 0.50 Windows QA 375/375; prior DEV 0.51 local checkpoint 211/211. This is one cumulative package implementing focused workstreams, not separately verified releases 0.52–0.55. Do not claim DEV 0.70 completed.

- DEV52: preserve previous payment plan as **advisory only** when draft lines are recalculated; keep actual legs empty until explicit valid reallocation. Retains prior cash/bank values across save/reopen; never silently replaces an existing split with cash. Validate complete next lines/legs before replacing existing values. No change to submitted settlement, handover, approval or ledger rules.
- DEV53: live aggregate drilldown for analytic CONSOLIDATED and SUMMARY, Manager/Admin only. Share report selection, use current matching group, reject mismatched preview hash, aggregate exact integer totals and paginate. Open existing detail endpoint with its existing RBAC. No identity fields added to drilldown. No historical reconstruction of snapshot; aggregate hash verifies report content, not identical transaction membership if aggregate totals stay the same.
- DEV54: stock movement history filter by branch, location, currency, movement type and inclusive WIB date; UI uses scoped already-loaded rows, not server-native paging. API supports branch and date validation. Does not change stock balances.
- DEV55: archive search includes actor/reason, in existing scoped text path; exports include actor/time/reason/prior workflow and use server-returned columns. Active journal exports retain the previous six columns. Existing archives with missing metadata show blank export values.
- DEV51 dashboard currency analysis retained. No migration or dependencies added. 14 migration files and 38 relational projections inherited.

## Executed locally
220/220 backend/unit/HTTP tests, 8/8 JSX parse checks, all .mjs syntax checks and isolated rich seed invariants PASS. Rich dataset 102 transactions, 44 shifts, 97 ledger entries, debit/credit Rp462,798,500. No actual browser, full TypeScript, production build, PostgreSQL or scale benchmark executed for this checkpoint. Actual Windows baseline remains DEV 0.50. Browser scripts extended for existing BNS, archive, stock and rich Manager scenarios; expected count unchanged 146. Two extra PostgreSQL scenarios prepared: expected 22. Combined target 388 tests, not actual pass count.

## Remaining work
Manual focused review (pp.73,100,124–129 and 144–155 relevant to selected features; register review for other rows only). 11 register entries have specific delta notes; original parity status remains unchanged, formal UAT NOT_RUN (164 matrix entries). No full field-by-field audit or closure of all 114 partial steps. KYC, administration, all 14 report definitions, relational write redesign, performance, independent security review, full screenshot audit and formal UAT remain open. Production gate remains locked; no real PII or official regulatory formats.

QA when ready: fresh extract, `npm.cmd install`, `npm.cmd pkg get version` -> 0.55.0, `./RUN_PG_ALL_QA.cmd`. No setup/seed required for QA only. Do not test intermediate checkpoints unless needed.
