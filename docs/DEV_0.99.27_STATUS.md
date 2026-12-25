# DEV 0.99.27 — Stock & Cash Read Lifecycle / Acknowledged Mutation Recovery

Cumulative from DEV 0.99.26. Simulation only. Windows QA deferred by user; DEV 0.99.5 (526/526) remains the last fully verified Windows baseline.

## Implementation
- Extend shared cancellable directory reader to stock and cash workspaces. Base rows and tab-specific supplements are independent parallel GETs with one cancellation scope. Publish only the validated complete bundle. Stock transfer/history and cash pending endpoints remain tab-specific; shifts/reconciliation summaries remain required for cash KPIs. No API, authorization or persistence changes.
- Validate collection shape, unique IDs or scoped cash location, exact integer strings, stock availability arithmetic, shift lifecycle and reconciliation arithmetic. Cash history also validates paginated rows, metadata and movement arithmetic, including recoverable out-of-range page. Legacy optional stock event fields may remain null. Client validation is not an authorization boundary.
- Failed same-page/tab refresh keeps last successfully loaded data and old tab/route; retry attempts the intended tab and only reads. Stock and cash show shared directory feedback. Cash history GET now aborts on context change/unmount and rejects malformed responses before rendering. It clears previous history during new filter reads.
- Acknowledged POST success for stock adjustment, dispatch/receipt, cash deposit/withdrawal, shift open/close, reconciliation snapshot/recount/review: a normal workspace refresh failure closes the modal as saved, shows explicit acknowledgement plus GET retry, and blocks opening new financial workspace dialogs against failed reads. No automatic POST replay. This does not cover unknown write outcomes or replace existing server-side concurrency/idempotency protections. Stock opening import and stock-count inline workflows are not migrated in this increment.
- No dependencies, migrations, business logic, financial engine, or permission changes.

## Verification
- 463/463 Node local regression passed, 0 failed/cancelled/skipped/todo (457 retained + six new). Real synthetic domain responses include nonempty transfer, shift, reconciliation, cash movement and stock event data; negative/corner cases cover invalid amounts, duplicate identifiers, scope denial, out-of-range pagination, cancellation, atomic read bundle and acknowledged write followed by failed refresh.
- Application parser syntax 77/77; changed MJS syntax checks passed. Not a Next.js build or TypeScript semantic check.
- Two new Playwright cases prepared, NOT RUN: malformed transfer GET retains old tab then retry completes target; acknowledged synthetic deposit followed by failed GET closes dialog, disables new deposit and GET-only retry verifies exactly one POST and one-rupiah delta.
- QA target 706 = 463 local + 194 browser + 7 rich + 42 PostgreSQL. 243 cases pending. No production release approval.

## Limitations / next
- Actual browser/Next.js build, PostgreSQL (including native history response compatibility), formal UAT and independent security audit remain unverified. Cancellation is client-side only. Bundle validation does not imply a transactionally consistent database snapshot across independent requests. No measured latency improvements claimed.
- Still full scoped cash shift/reconciliation and stock collections. Stock count and opening workflows, report lifecycle, stock history pagination, cash review detail GET, uncertain mutation outcomes, native router transitions, global form guards and route component decomposition remain open. This checkpoint focuses on primary stock/cash workspaces and paginated cash history.
