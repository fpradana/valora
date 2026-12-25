# CP50 — QA readiness, iterations 165–169

Source baseline: CP49. Application runtime version retained (`0.99.139-ui.22`); source fingerprint distinguishes checkpoints. No production or financial policy enablement.

| Iteration | Implementation | Evidence |
|---|---|---|
| 165 | Populated permission migration replay: compare policy/history counts and SHA-256 before/after | Evidence verifier tests PASS; actual PostgreSQL NOT_RUN |
| 166 | Three disposable PG cases: competing revision writes, rollback and tenant/key constraints; validate canonical permission state before/after PgStore callback | Source and unit regression PASS; actual PG NOT_RUN |
| 167 | Nine-case isolated browser governance/revocation suite across Classic/Purity/Aura and API permission checks | Source syntax and evidence verifier PASS; actual browser NOT_RUN |
| 168 | Windows wrapper for preflight, JSON browser, optional PostgreSQL and run-specific evidence bundle | Source review only; PowerShell/Windows NOT_RUN |
| 169 | Exact release gate counts updated to 1381 unit/HTTP and 51 PostgreSQL tests; no silent stale-count approval | 1381/1381 unit/HTTP in four disjoint shards; 738/738 syntax |

## Running the prepared QA

Extract CP50 into a new folder. Do not copy working `.env.local`, `.valora`, database dumps or customer records. Node >=22.9, sufficient disk for temporary dependency copy, and local browser are required. The wrapper installs dependencies using `npm ci` if missing. If Edge and Playwright Chromium are both unavailable, install Chromium with `npx.cmd playwright install chromium` and rerun. All testing uses synthetic fixtures.

- Double-click `RUN_CP50_QA.cmd` for preflight, Next production build, standard/rich browser suites, and the separate JSON-only RBAC browser rehearsal. No PostgreSQL is required for this route.
- From CMD: `RUN_CP50_QA.cmd -PreflightOnly` for dependency-free preflight only.
- From CMD: `RUN_CP50_QA.cmd -PostgreSQL` for the JSON route plus existing disposable PostgreSQL integration and app/scale/release checks. Requires a running local PostgreSQL instance and maintenance credentials, entered only in the secure prompt. No working database is selected. This is not a requirement to run any production DB.
- Each invocation produces `QA_CP50_RESULTS/<run-id>.zip`. Review the contents before uploading. The wrapper selects known reports with the current run ID and redacts PostgreSQL URLs; it is not a guarantee that all possible secrets are removed. Do not upload credentials, private state, or backups. If ZIP creation fails, retain the folder. Raw logs remain in the original QA output folders for local investigation.

## Evidence interpretation

`TARGET.unit=1381`, `TARGET.pg=51`, standard browser target 261 and rich browser target 7 retained from prior code; actual browser counts not validated here. JSON RBAC suite expects 9 additional named cases and checks report provenance and cleanup. JSON RBAC stage runs only in the JSON app runner, not in the legacy PostgreSQL full-stack release gate. The Windows wrapper with `-PostgreSQL` runs both, but does not grant formal release acceptance. The PostgreSQL replay stage compares canonical permission policy/history fingerprints before and after running all migrations on populated disposable data; actual SQL runtime has not been exercised here.

Actual execution in this container: 4 disjoint unit shards, 325 + 366 + 351 + 339 = 1381, no skip/cancel/todo/fail; syntax 738/738; isolated standard/rich seed integrity and in-memory benchmark pass. Single preflight command was interrupted by the execution limit before it produced its own final summary; those component results are separate evidence, not a complete preflight PASS. Next/React/Playwright/pg dependencies, PostgreSQL service, and PowerShell are unavailable here. No production build, browser screenshot validation, PostgreSQL integration or UAT claimed. Governance remains JSON-only rehearsal, default off, no new operational Super Admin grants. Accounting posting policy pending. No change to financial formulas, UI assets, static demo, or migrations.
