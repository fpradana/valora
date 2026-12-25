# DEV 0.99.30 — Unknown Mutation Outcome Recovery

Cumulative from 0.99.29. Synthetic sandbox only. Windows QA deferred per user request. Last full verified baseline DEV 0.99.5 (526/526).

## Implementation
- `src/client-interaction996.mjs`: retain original idempotency key for uncertain tracked writes after network errors, unreadable JSON or server 5xx. No automatic replay. Explicit identical retries preserve key; reject replacement key. For financial command paths, reject altered payload on the same method/path while an uncertain operation exists. A later rejection does not erase an already uncertain record. Successful replay clears the record.
- `checkPending` uses existing GET `commands/:key`; validates SUCCEEDED/UNKNOWN, ignores results after session reset, and does not expose the response body. UNKNOWN is not proof of failure. SUCCEEDED denotes a recorded command, not current resource state. Existing actor/tenant/branch/location/role scope enforced by domain.
- Recovery panel in shared workspace and generic form dialog: list uncertain operations without displaying payload, resource ID or key; manual read-only status check; instruct user not to create replacements. Logout confirmation and beforeunload guard when pending. In-memory only, no local storage. Existing authentication and audited document-content reads excluded from tracking.
- Six tests cover lost draft and cash acknowledgement, exact replay, changed payload and key rejection, UNKNOWN, malformed status, session reset, scope isolation, and metadata minimization. Deposit test verifies amount and ledger only change once in synthetic domain.
- One new browser scenario simulates successful POST with invalid acknowledgement via intercepted response, GET status check, identical explicit replay and exact balance verification. Prepared, NOT RUN.

## Verification
- Final local evidence: see test-results-dev9930.txt. Target 481 unit/local + 199 browser + 7 rich + 42 PostgreSQL = 729. 248 pending browser/rich/PG checks.
- 79/79 app JSX/TSX/TS syntax parse; browser script syntax check. Syntax is not typecheck, production build or browser runtime verification.

## Decisions and limits
- Recovery metadata and payload fingerprint exist only in current JS session; refresh, logout, password change or session expiry can clear it. No persistent pending-command registry or cross-session reconciliation yet. Do not assume UNKNOWN means no mutation; consult journal before new operations. Acknowledged status does not auto-refresh or clear form; user can explicitly replay identical payload to recover response. No global financial freeze: changed payload block is limited to same protected method/path; other endpoints, browser tabs and special workflows require further audit. Multi-step flows with successful earlier steps and failed later steps are not atomically recovered by this client mechanism. Preview/download and authentication exclusions are intentional. No official production readiness or regulatory submission.
- No dependency, migration, schema, financial engine, domain/API or permission changes. Next.js production build, Playwright, rich dashboard, PostgreSQL, formal UAT and independent security audit remain pending.
