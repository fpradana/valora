# VALORA DEV 0.99.93 — Security Browser Selector & Checkpoint Remediation

## Windows evidence received (DEV 0.99.92)
Source: QA_SECURITY_RESULTS.zip / SUMMARY.json, run 6f25f4f02719210195871ecaa1b808ac, version 0.99.92, disposable PostgreSQL, required binding, idle 60s, TTL 900s. Build, TypeScript, strict health, migration, synthetic seed, 12/12 HTTP security cases, Edge launch and cleanup PASS. First browser case `browser MFA enrollment and one-time acknowledgement` FAIL (TimeoutError); next 3 NOT_RUN. PostgreSQL integrity stage NOT_RUN. Overall SECURITY_QA_FAIL_OR_BLOCKED. No standard QA evidence for 0.99.92 was supplied; prior 0.99.91 standard QA 1103/1103 remains historical only.

## Diagnosis
A concrete selector defect was found in `scripts/security-browser9991.mjs`: `aside nav` cannot contain Pusat bantuan because `app/components/valora.jsx` renders its button as a sibling after `</nav>`. This defect affects enrollment and both maker/checker help navigation. It is a strong candidate for the first timeout; exact failure step was not recorded in 0.99.92 so other causes cannot be excluded.

## Changes
- `scripts/security-browser-steps9993.mjs`: scope to `#valora-sidebar`, role/name exact match, wait for `/workspace/help`, click named action, wait for named dialog. Shared by all three help navigations.
- `scripts/security-browser9991.mjs`: wait for workspace not busy before proceeding; preserve all four named security scenario groups and original assertions; add 26 fixed checkpoints covering enrollment, challenge, recovery login, explicit renewal, maker-checker and target replacement. Recovery-screen visibility also awaited immediately after enrollment and replacement confirmation.
- `scripts/qa-security-pg9991.mjs`: append `browser_steps` entries (RUNNING, PASS or FAIL and fixed TIMEOUT/ASSERTION_FAILED/OPERATION_FAILED code) and persist report after every checkpoint. No raw Playwright exception, DOM, screenshot, URL, response body or credential in checkpoint output. Existing safe stage/case diagnostics unchanged. Security gate still requires all 16 cases and 13 lifecycle stages PASS; partial progress is not acceptance.
- Four new unit regressions for actual sidebar source/locator contract, fixed checkpoint IDs, safe output and failure propagation. No case removed or weakened. Version and release target synchronized.

## Executed local checks
- Full unit/HTTP: 821/821 PASS; fail/cancelled/skipped/todo all zero, exit 0.
- Targeted security runner regression: 12/12 PASS (4 new, 5 launcher, 3 evidence gate).
- Node syntax: 3 modified/new runner modules PASS.
- Representative local Chromium navigation fixture attempted, blocked by environment browser policy (ERR_BLOCKED_BY_ADMINISTRATOR); not counted as pass. No actual Next.js or PostgreSQL runtime rerun here. Full preflight not rerun.
- No changes to application logic, schema, dependencies, permissions or security policy beyond version metadata.

## Windows retest
Extract fresh 0.99.93; `npm.cmd install`, `npm.cmd pkg get version`, `npm.cmd run qa:security:browser-check`, `RUN_SECURITY_PG_QA.cmd`. Send `QA_SECURITY_RESULTS.zip` (SUMMARY.json) if any failure. Inspect `browser_steps` last FAIL/RUNNING to identify checkpoint; do not upload secrets. If security PASS, run `RUN_PG_ALL_QA.cmd` and upload three standard QA archives. Target 821+242+7+42=1112 standard, 12+4=16 dedicated, 1128 total. Different-version reports cannot be combined. Production remains simulation-only; formal UAT remains unaccepted (0/218).
