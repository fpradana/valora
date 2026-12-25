# VALORA DEV 0.99.92 — Security browser runner remediation

## Actual Windows evidence (0.99.91)
Source: user-supplied `valora-dev-0.99.91.zip`, 249 archive entries. Standard QA run `adbf790fb0ce44b6b244c22484c54968`, matching three summaries. Unit/HTTP 812/812, main browser 242/242 (unique, no recorded errors), rich browser 7/7 (unique, no recorded errors), PostgreSQL 42/42; all required standard stages, scale, backup/restore and cleanup PASS. Empty bug register. 210 screenshots. Standard subtotal 1103/1103.

Independent security run `c0e181f86d4a391b107f97b5e3427786`: strict binding, idle 60s, absolute 900s, PostgreSQL. All 12 HTTP cases PASS (including concurrent recovery and real idle expiry), build and typecheck PASS. Browser security stage FAIL with generic diagnostic; all four individual browser cases NOT_RUN; PostgreSQL integrity stage NOT_RUN. Stop/drop/remove cleanup PASS. Overall 1115/1119 named cases passed, 4 not run; security gate not accepted. No proof of production readiness or formal UAT.

## Diagnosis and patch
The standard and rich browser scripts launch installed Microsoft Edge first, then Playwright-managed Chromium. The previous dedicated runner attempted only Chromium. Since the failure was before any case was recorded and the original error was intentionally sanitized, a missing managed Chromium installation is a plausible cause, not confirmed. Other launch or import failures remain possible.

- `scripts/security-browser-launch9992.mjs`: shared Edge-first/Chromium fallback, fixed diagnostic codes (no original error text), OS environment allowlist excludes secrets and debugging settings.
- `scripts/qa-security-pg9991.mjs`: captures safe `browser_launch` attempt records and `browser_phase` (import, launch, scenario, close, complete) in SUMMARY.json. Actual four scenarios, 12 HTTP checks, 13 lifecycle stages and mandatory integrity/cleanup gate are retained. No new permission or business logic. No screenshots, raw browser traces or credentials are written by the security suite.
- `scripts/qa-security-browser-check9992.mjs`: fast isolated `about:blank` browser/context smoke check; no DB or application server. Uses same launcher. Does not count as security runtime acceptance.
- Five new unit tests: Edge preference, Chromium fallback, both fail, safe classifications, allowlist. Target 817 standard unit cases. No old tests deleted or weakened.
- Version and standard release target synchronized: 817 + 242 + 7 + 42 = 1108 standard; 12 + 4 = 16 security; total 1124. Reports from different versions cannot be combined into a same-version acceptance gate.

## Retest (Windows, disposable synthetic only)
Extract 0.99.92 into a fresh directory. `npm.cmd install`, `npm.cmd pkg get version`. Run `npm.cmd run qa:security:browser-check`. If no browser available, install Chromium using `npx.cmd playwright install chromium`, then repeat smoke check. Run `RUN_SECURITY_PG_QA.cmd` first; send `QA_SECURITY_RESULTS/<run>/SUMMARY.json` if it fails. Once security passes, run `RUN_PG_ALL_QA.cmd` for the version-aligned standard gate (can run both sequentially). Do not include passwords, .env.local, key values, recovery codes or grants. Keep application production restriction enabled.

## Limits
Actual browser launch and full runtime rerun cannot be performed locally because the project dependencies are absent. Smoke command locally reports missing Playwright as expected (not PASS). Full preflight/seed/performance not rerun. No app changes apart from version metadata; no dependency/schema/financial logic changes. Formal UAT 0/218. Security and production acceptance still open.

## Executed local evidence (0.99.92)
- Full unit/HTTP regression 817/817 PASS, 0 failed/cancelled/skipped/todo (exit 0).
- Targeted launch and earlier security evidence regression 8/8 PASS.
- Node syntax check: three changed/new runner modules PASS.
- Actual browser smoke check: BLOCKED, Playwright dependency missing; expected nonzero result, not a runtime pass.
