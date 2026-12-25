# Pre-UAT readiness — DEV 0.99.67

Scope: review existing PRD_TRACE_DEV_0.99.67.csv (47 rows) and UAT_EXECUTION_DEV_0.99.csv (218 cases). Documentary review, not an execution of UAT. Do not infer completion from source mappings.

| Gate | Evidence | Status |
|---|---|---|
| Local automated regression | test-results-dev9967.txt (669/669) | PASS |
| Source parse | syntax-results-dev9967.txt (389/389) | PASS (syntax only) |
| Next production build | build-results-dev9967.txt (next missing, exit 127) | BLOCKED |
| TypeScript full check | dependency missing | NOT RUN |
| Browser automation | 237 existing scenarios | NOT RUN |
| Targeted native faults | NATIVE_ROUTER_ACCEPTANCE_DEV_0.99.67.csv | NOT RUN in browser |
| Rich dataset browser | 7 | NOT RUN |
| PostgreSQL integration | 42 | NOT RUN |
| PG scale, security, visual | independent evidence required | NOT RUN |
| Formal P0 UAT | 133 | NOT RUN |
| Formal P1 UAT | 85 | NOT RUN |

## Release blockers from existing trace (priority recommendation, not user-approved production policy)

1. Runtime and scope isolation: DG-14 and DG-15 — actual browser history, keyboard/focus, cross-tab/sessions, tenant/cabang/export isolation and PostgreSQL verification. FR-01/02 — recovery/MFA/session/admin policy.
2. Financial integrity: FR-05/06/09, DG-05/08/10/11/12 — production approvals, authoritative rates, historical baseline, correction and bank verification policy; independently verify ledger, atomicity and concurrent writes under PostgreSQL.
3. KYC and sensitive data: FR-04/08/10/11/12/13/25, DG-04/13 — authentic document storage and retention, identity verification, BO/PEP, watchlist, threshold and operator review rules. Keep synthetic data only until approved.
4. Reporting: FR-18–29, DG-01/02/07/16 — regulator formats and definitions, official rate sources, actual SQL/PG and sample regulator reconciliation; no live submissions.
5. User experience and operations: FR-30/31, DG-09/14 — actual UI/UX, error/empty states, accessible focus, contextual help and tutorial/manual verification.

## Execution order
- In an isolated synthetic environment with existing dependencies: build and typecheck, existing browser suite and the new manual fault matrix. Collect actual screenshots, console/network failures, exact build and run identity.
- Run remaining rich, PG and scale suites; log defects and rerun affected tests before independent acceptance.
- Assign named testers, run all 133 P0 and 85 P1 cases with screenshots/logs and reviewer. Record actual run, observed results and defect IDs; never overwrite NOT_RUN based solely on related unit tests.
- Policy owners approve official business rules and regulatory/PII boundaries separately. All mandatory gates and unresolved blockers must be reviewed before release.
