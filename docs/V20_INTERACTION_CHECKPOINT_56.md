# CP56 — PostgreSQL QA readiness and configuration boundary

CP55 actual local evidence: 1,401 unit/HTTP, 261 standard browser, 7 rich browser, 10 JSON RBAC browser, no browser errors, build and TypeScript passed, exit 0. This is historical evidence for CP55 only. CP56 is not production approved.

## Implemented changes

1. Fix mixed JSON/PostgreSQL run selection: PostgreSQL release verification explicitly selects the PostgreSQL app summary under the shared invocation ID; duplicate matches still fail closed.
2. `RUN_CP56_QA.cmd -PostgreSQLOnly` performs synthetic preflight then PostgreSQL integration, standard/rich full-stack QA, and scale QA without a separate JSON full-stack suite. `-PostgreSQL` performs both modes. The default runs JSON only. `-PreflightOnly` checks synthetic source readiness. PostgreSQL-only still runs unit regression as part of preflight and the PostgreSQL app suite.
3. Release evidence requires populated permission snapshot counts and SHA-256 digest equality before/after migration replay. Missing evidence is a failure. Include PostgreSQL migration, integrity, performance and server logs in the evidence collector; runner scripts are included in the candidate fingerprint and isolated source copy.
4. Explicitly reject incompatible rehearsal configurations with HTTP 503 `RBAC_CONFIGURATION_INVALID` before accessing the database or authenticating. Dynamic permissions are still a JSON simulation; PostgreSQL permission storage QA does not imply PostgreSQL governance or dynamic operational authorization. Legacy PostgreSQL remains supported with rehearsal flags off. Do not enable either rehearsal flag on PostgreSQL.
5. Regression covers flag boundary, HTTP rejection, source-copy runner inclusion, storage-specific selection and replay evidence. Windows PowerShell, PostgreSQL server, Next.js production build and Playwright are not available in the authoring environment and have not been executed on CP56.

## Local next step

Extract CP56 into a fresh directory. Do not copy real data, credentials or .env files. If PostgreSQL is installed and running locally, run `RUN_CP56_QA.cmd -PostgreSQLOnly`. The maintenance database account must be permitted to create/drop disposable local databases. Enter credentials only in the local masked prompt; no cloud or production database. `SETUP_POSTGRES.cmd` is not required for this QA mode. Return the generated ZIP under `QA_CP56_RESULTS`, after inspecting it for secrets. If PostgreSQL is not installed, install a local PostgreSQL server first; do not enter a remote database URL. Use `RUN_CP56_QA.cmd -PostgreSQL` when both full-stack modes need fresh evidence. The dedicated security runtime QA remains separate. CP56 is not a feature freeze or production release.
