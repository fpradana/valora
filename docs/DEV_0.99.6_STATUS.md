# DEV 0.99.6 — Interaction recovery & scoped field validation

SIMULATION ONLY. Exact source baseline DEV 0.99.5, Windows user QA 526/526 (323 unit/HTTP + 155 standard browser + 7 rich + 41 PostgreSQL), run 5e8f8b9975b0434e985350a400c28641. Full stack ZIP 2026-12-06T09-04-41-351Z and matching PG summaries. No production approval.

## Implemented

| Change | Requirement trace | Evidence / limitation |
|---|---|---|
| Shared client transport extracts existing idempotency-key handling; read failures have distinct recovery copy; malformed response retained as uncertain; no automatic retries | PRD FR-01, section 10 quality/integrity, D-02/04/05 | Eight helper tests cover network, malformed response, changed payload, 422, 500, expiry and login boundaries. No cross-login key replay. Does not resolve unknown operations automatically. |
| Session expiry from authenticated API requests resets workspace state, closes previews/editor, returns to login; initial unauthenticated `/me` remains normal | FR-01, audit navigation/session recovery | New helper test and browser case prepared. Browser not run. Does not add new server auth rules. |
| Dashboard failure after successful login or session bootstrap shows explicit recovery screen; no workspace shell until successful initialization | FR-01, audit SINTA navigation/loading, section 10 NFR | Browser fault-injection case prepared; retry is explicit and reads only. |
| Optional date ranges preflight for journal, archive, review, customer registration/birth and customer history; inline error, block invalid apply, preserve last applied filter | FR-04, reporting/filter workflow, source API date contracts | Valid open-ended ranges preserved; no arbitrary max period imposed. Browser coverage prepared for journal and customers; other scopes source review only. |
| Shared modal maps exact uniquely identified FIELD_REQUIRED 422 to field and focuses it; ambiguous/general errors remain form-level | PRD FR-04, section 10 focus/error requirements | Unit mapping test and real backend rejection browser case prepared. No claim of all server codes mapped. |
| Recovery layout and toolbar error wrap | Visual & UX blueprint; maintain current green design | CSS/source syntax only; no new browser render inspected. |

## QA

- Local unit/HTTP: 331/331 PASS, no skipped/failures, `test-results-dev996.txt`. Release-gate unit tests rerun after final target update (`release-gate-unit-dev996.txt`). JSX parser 8/8 PASS (`syntax-results-dev996.txt`). Node syntax on client and runner PASS.
- Four additional Playwright checks prepared: dashboard malformed response/retry, invalid date/no request/recovery, actual logout/revoked session and relogin, actual customer server field rejection/focus/no mutation. Browser NOT_RUN. The intentional HTTP 401 and 422 are counted and asserted in their designated tests, only one exact method/path/status is exempted per test; all other errors remain recorded. No prior test removed.
- Target 538 = 331 + 159 + 7 + 41. Production build, TypeScript semantic checking, real Playwright, PostgreSQL, migration/reapply/restore and scale on this version NOT_RUN. No installed Next.js dependencies in builder. No schema/dependency/financial engine/permission change.
- Existing 218 formal UAT cases NOT_RUN; 188-step parity not closed (historical 114 partial, 33 policy blocked); D-01–20 remain open, independent security review not done. Context register DEV 0.99.4 and visual review DEV 0.99.5 remain the reference. No fresh full PRD/manual audit or current-version screenshot review; do not claim application-wide UX maturity.

## Next

Detailed per-field/role audit and semantic mapping of remaining backend errors; positive/negative/conditional validation beyond mapped dates; confirm dialogs, loading and navigation across independent workspaces; accessible table/filters and mobile; native-resolution screenshot review and PRD/SINTA trace closure. Keep financial posting/ledger gates unchanged. Run same benchmark for comparable evidence.

Windows: new folder; `npm.cmd install`; `npm.cmd pkg get version` (0.99.6); `.\RUN_PG_ALL_QA.cmd`. Upload matching full-stack QA ZIP, both summary JSONs, postgres and scale logs. Disposable synthetic databases only.
