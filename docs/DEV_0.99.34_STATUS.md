# DEV 0.99.34 — Exchange Wizard Decomposition & Scoped Reads

## Scope
- Cumulative source from DEV 0.99.33; no dependency, database migration, API contract, authorization, or financial engine changes.
- Extract the five-step transaction wizard into `app/components/exchange-wizard.jsx`; inject the existing API client rather than create a new session or mutation client. Keep step routing, saved-draft prerequisites, field validation, dirty guard, and idempotency/reconciliation behavior.
- Replace the customer and representative directory effects with `useScopedRead`. GETs are cancelled on unmount or identity change; read identity hides previous CIF data before effects run. Validate pagination, unique IDs, display fields and explicit archived flag for customer responses; validate synthetic references, status, ownership indicator, versions and maximum 50 rows for representative responses. Authorization remains server-side. The active customer API omits the archived field for active records.
- Preserve initial fetch, explicit search, reset, paging, same-query refresh, and representative registration/status refresh. Invalid response shows error instead of empty directory; retry does not repeat a write. Representative status changes now re-read the directory rather than patch the displayed row locally.
- `valora.jsx` reduced from 90,158 to 67,626 bytes (24.99%); extracted wizard 22,452 bytes. This is a source-size measure, not bundle or runtime optimization.

## Verification
- `npm test`: 506/506 local tests pass, zero failures/cancelled/skipped/todo. Six additions test real seeded directory response, scope, empty and malformed response, pagination, representative active/inactive states, duplicate IDs, encoding, cancellation, read-only invariants.
- Application syntax parser: 84/84 JSX/TSX/TS files. Extracted wizard also checked for unresolved local identifiers with TypeScript (not full typecheck).
- Browser suite: 203 scenarios prepared, including new malformed customer directory and GET-only retry test; not executed. Rich dashboard 7 and PG integration 42 not executed. Total release gate target 758, 252 deferred.
- Last fully verified Windows baseline remains DEV 0.99.5 (526/526). No release acceptance.

## Limitations and next priorities
- Native Next.js router transitions still pending. Wizard UI extracted but orchestration and other domain components remain in shared workspace shell. Profile inspection and stock advisory are explicit actions and not migrated in this increment. The representative directory retains existing 50-row cap, not server pagination.
- Production Next.js build, full TypeScript check, live browser execution, PG concurrency, formal UAT, and independent audit are not verified. No actual screenshot or performance claim.
- Next: separate journal/customer worklist presentation, persist safe list state, then consolidate browser QA and visual/PRD/SINTA audit before release.
