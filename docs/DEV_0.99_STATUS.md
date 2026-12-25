# DEV 0.99 — Cumulative QA release candidate (simulation only)

Known stable Windows baseline remains DEV 0.84 HF1 (458/458). DEV99 is an unaccepted QA candidate, not a release or production readiness declaration. Run cumulative QA now before further database changes.

## Changes
- New `scripts/release-gate99.mjs`: verifies matching DEV99 version/run ID across isolated full-stack, PG integration and PG scale summaries; required stage statuses, disposable database creation/removal identities, exact test counts, no skips/cancellations/todos, distinct passing browser case names and zero reported browser errors. Only the explicit separate PG integration NOT_RUN marker inside the full-stack suite is permitted, and then the independent PG suite must be complete.
- `RUN_PG_ALL_QA.ps1` generates a fresh run ID and selects only summaries from that invocation, then runs the release evidence gate. No selection based on latest timestamp alone. Missing or ambiguous reports fail. `npm run qa:release -- <appDir> <integrationDir> <scaleDir>` rechecks explicit folders.
- Unit and PG runners now verify actual Node test summary counts even if child exit code is zero; browser stages check result JSON, and full-stack temporary folder cleanup failure fails the runner. Timeout always fails a stage. Integration logs creation of the backup restore database so identity can be matched on cleanup.
- Gate verifies evidence structure, not independent authenticity, completeness of security audit, manual acceptance, or production approval. It does not provide cryptographic attestation. `AUTOMATED_QA_PASS` explicitly returns `formal_uat: NOT_RUN` and `release_accepted: false`. No app runtime, schema, dependency, financial rules or policy gate changes. No additional SINTA functionality claimed.
- `UAT_EXECUTION_DEV_0.99.csv` copies all 218 UAT scenarios (133 P0, 85 P1) from historical audited matrix and adds blank execution fields. Historical supporting evidence stays intact and is not a new result. Formal statuses remain NOT_RUN.

## Verification
301/301 local tests, zero failures/skips, including 3 new evidence tests; Node counter parser also checked with the actual historical Windows PG log (33/33). Synthetic complete evidence passes only automated gate; wrong version, mismatched run, missing/duplicate stage, skipped or incomplete tests, mismatched cleanup and browser errors rejected. Rich seed validation: 102 transactions, 44 shifts, 97 ledger entries, debit/credit 462798500, zero difference. Acceptance historical trace valid: 188 pages, 750 steps, 138 supported pages, 44 supported UAT, 218 formal NOT_RUN. Actual PowerShell, full Next build, TS typecheck, browser and PostgreSQL are NOT_RUN in this environment (dependencies and PG absent). Local unit results do not verify the full Windows orchestration.

## Required next action
Fresh extraction; npm.cmd install; npm.cmd pkg get version (0.99.0); .\RUN_PG_ALL_QA.cmd. See QA_EXECUTION_DEV_0.99.md. Target 301 unit + 150 standard browser + 7 rich browser + 41 PG = 499. Full-stack lifecycle and scale checks also required. Only after reviewing artifacts may we designate a new automated baseline.

## Open product acceptance
Unchanged formal parity 18 AVAILABLE_SIM / 23 DIFFERENT_CONTROL / 114 PARTIAL / 33 POLICY_BLOCKED. Transaction underlying document vault, full review workflow, consolidation detail, admin notices/actions and other partial rows remain open; no false parity promotion. JSONB still canonical; relational cutover not done. Formal UAT, independent security audit, current screenshots and visual signoff remain open. Production gates remain locked.
