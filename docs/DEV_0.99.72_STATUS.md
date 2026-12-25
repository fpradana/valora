# DEV 0.99.72 — Browser regression remediation II

Baseline: exact 0.99.71 source. Windows evidence run e589f7c5b4a740fd83b46b8d6aaa3eca, PostgreSQL isolated synthetic dataset. Main browser completed 239: 222 PASS, 17 FAIL, no global page/console errors in browser-results.json. Unit 700/700, build, TS, HTTP health, rich browser 7/7, separate PostgreSQL integration 42/42, canonical/projection integrity, migration reapply, backup/restore, and scale PASS. Historical total 971/988; formal UAT NOT RUN.

## Application changes
- Audit actions (DEV07/25/9925/9952): observed ReferenceError `checkRead is not defined` in browser diagnostics/screenshots; define per-action workspace fence, use readScopedAuditPage for validated scoped GET, guard commit, retain existing retry and URL privacy. No mutation.
- Settings (DEV09/10): clicking already active sidebar Pengaturan refreshes current section without resetting it to accounts or creating a route; normal tab changes still use guarded native navigation. QA waits for committed documents/legal route. This addresses refresh behavior, not a permissions change.
- DEV9920 rejected Forward: observed unexpected dashboard after traversal; exact failing step/index absent from older diagnostics. Prefer actual browser Navigation API entry indexes when supported for rollback and matching returned entry; fall back to existing history metadata on other browsers. Re-stamp committed metadata on return. Add exact URL/index and dialog-closure checks and history diagnostics. Root cause remains a hypothesis; real browser verification required.

## QA changes
- DEV11, DEV9960, DEV9962: scope to dialog/textbox or combobox rather than ambiguous label shared with table header.
- DEV9913: assert inline field error, not duplicate summary text; wait for editor dismissal. DEV9965/9960 close named icon explicitly (not two buttons named Tutup).
- DEV34: open advanced filters before interaction. DEV9925 KYC: compare non-action data cells; separately verify blocked decisions and refresh warning. DEV9943: scope invalid-period assertion to event table, not independent reconciliation. DEV9948: count days only in transaction-count chart, not nominal chart. DEV9964: verify transit summary against API; require correct empty state for zero results; retain no-write and read assertions. All 239 cases remain; no failures marked as passes, no cases skipped.
- New tests: 5 (real audit domain read/search/paging/sort/empty, malformed retry, session fence, history browser-index rollback and fallback). Targeted 17/17, cumulative 705/705 PASS. Node syntax check of modified MJS PASS. No full JSX/TS/runtime verification on this environment.

## Release
No financial formulas, schema, dependencies or RBAC changes. DEV 0.99.72 target 993 automated checks = 705 local + 239 browser + 7 rich + 42 PG. Prior Windows evidence is historical; build, TS, browser, PG not rerun for new version. Formal UAT 0/218. Extract clean, npm.cmd install, npm.cmd pkg get version (0.99.72), RUN_PG_ALL_QA.cmd. Return QA ZIP and separate summaries/logs. Do not use production DB or downgrade.
