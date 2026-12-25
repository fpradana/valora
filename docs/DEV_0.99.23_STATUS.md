# DEV 0.99.23 — Scoped Read Lifecycle & CIF Import History

Simulation only; exact DEV 0.99.22 ZIP baseline. Windows QA deferred per user. Last fully verified baseline DEV 0.99.5 (526/526).

## Changes
- Shared read-only lifecycle (`src/scoped-read9923.mjs`, `app/components/scoped-read.jsx`) with AbortController, cancellation of superseded or unmounted GET reads, render-scope identity, loading/error/success/idle states, explicit retry and basic response envelope validation. No automatic retries, no mutation replay. No data cache. A canceled read cannot trigger a late session-expiry callback; active session-expiry semantics remain unchanged.
- Customer import extracted from product10.jsx into customer-import.jsx. Shared file export helpers extracted into file-download.jsx with compatible re-exports. Manager/Admin CIF batch history loads automatically on opening the import panel, refreshes after explicit preview/commit, distinguishes successful empty from failure, and retries. Existing ownership/role checks unchanged. Closing panel discards selected batch (server batch remains intact); no new route for CIF import in this increment.
- Underlying metadata directory and administrative history use same scoped read lifecycle; filter and page changes invalidate old result and request. Errors expose retry. Underlying content preview remains explicit audited POST.
- API client accepts optional signal for GET only; reject signal on non-GET before dispatch. No changes to write idempotency, business rules, endpoints, schema, permissions or dependencies.

## Verification
439/439 local Node tests pass, zero failures/skips (433 retained + 6 added). Cases cover successful empty, failures/retry/invalid envelope, late results after cancellation, render identity, obsolete 401 during JSON parse, rejected write cancellation and pre-aborted GET. App parser syntax 76/76; changed MJS modules and QA scripts checked with node --check. Not production build or TypeScript typecheck. One prepared, unrun browser test: CIF import history auto-fetch, fault injection and retry without mutation. QA target 673 = 439 local + 185 browser + 7 rich + 42 PG.

## Limitations
Cancellation is client-side; no guarantee that server computation stops. Only three directory/history consumers migrated, not global workspace fetch or all forms. CIF history API still returns full owned collection and is not server-paginated; no CIF import deep link. Next.js native router transitions, per-route components, filter URL persistence and global dirty guard remain open. Actual browser, Next.js build, PostgreSQL, independent security review, formal UAT, production readiness not verified. No production use.
