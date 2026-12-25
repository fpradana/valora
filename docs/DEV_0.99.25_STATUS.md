# DEV 0.99.25 — Audit, Rate History & KYC Read Lifecycle

Cumulative from DEV 0.99.24. Simulation only. Windows QA deferred by user. Last fully verified Windows baseline DEV 0.99.5 (526/526).

## Implemented
- Audit directory and KYC review workspace now use the shared GET-only directory reader for initial reads and refreshes. Audit searches, sorting and pagination use the same reader and preserve last committed rows and applied filters until a valid response arrives. Retry repeats only the failed GET, with the original requested parameters. Initial navigation failures still use the existing workspace recovery mechanism.
- Rate-history directory now uses the shared read core, cancels in-flight reads on unmount/supersession, validates server response, retains last successful table during refresh/failure and offers GET-only retry. Automatic initial load remains. No official rate feed or approval rules changed.
- Validate paginated audit and rate-history envelopes and row identity, timestamp, nested rate values, duplicates and audit masking (reject unexpected raw event `data`). Accept out-of-range pages returned by existing backend pagination so the existing table first-page recovery remains possible. No backend contract changes.
- KYC read validates the three collections (requests, documents, merges), identity, version and required renderable fields including related parties. No change to masking or backend authorization. Added explicit refresh action; all decisions and merge comparison are disabled while the read fails or is in progress. After a successful KYC decision, an ordinary refresh failure is reported separately through directory feedback instead of treating the decision itself as failed; session expiry still follows existing recovery. No automatic replay of mutation.
- Distinct successful-empty and filtered-no-result messages for audit, rate history and KYC tables. DirectoryFeedback now distinguishes first load/failure from retained rows.

## Verification
- 451/451 local Node tests passed, zero failed/skipped/cancelled/todo (445 retained + 6 new). New tests exercise actual nonempty sandbox responses, masked data, scope restrictions, malformed nested fields and pagination, out-of-range pages, GET-only retries and canceled delayed KYC response. 77/77 application TS/TSX/JSX syntax checks passed, plus node --check for changed MJS scripts. Syntax check is not a build or typecheck.
- Three browser scenarios prepared, not run: malformed audit response with retained list and retry; rate history default load, malformed refresh and no results; KYC read error retaining rows, blocking decisions and retry. Target 689 = 451 local + 189 browser + 7 rich + 42 PG. Pending 238.

## Limitations
- KYC worklist still reads three complete scoped collections; no server-side pagination or dedicated routes for document and merge review. Rate history refresh remains explicit after rate edit (automatic on entry). No universal read lifecycle or global dirty-form guard yet. Audit search text is not persisted in URL. Data validation here is a client rendering contract, not an authorization boundary. In-flight GET cancellation does not guarantee cancellation of server work.
- No new dependency, database migration, API, route, financial engine or permission changes. Production build, browser actual rendering, PostgreSQL integration, independent security review, formal UAT and production release remain unverified.
