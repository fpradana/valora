# DEV 0.99.26 — Compliance Read Lifecycle & Mutation Recovery

Cumulative from DEV 0.99.25. Simulation only. Windows QA deferred by user. Last fully verified Windows baseline DEV 0.99.5 (526/526).

## Implementation
- Shared directory reader now supports Compliance. Scoped workspace and CIF options run as independent parallel GETs, sharing the cancellation signal. Publish the complete validated pair only; a failure aborts the remaining sibling and retains the last successful workspace and options. Rules tab still skips the CIF read. Existing API contracts and server authorization unchanged.
- Validate screening/watchlist/case/rule collections, unique row identifiers, enum values, versions, and customer option shapes. Validation is a client rendering contract, not an authorization boundary. Screening context uses the reusable scoped read hook with ID, nested shape, count, bounded history and enum validation. Retry and cancellation on context change/close are GET-only.
- Compliance has explicit refresh and directory error feedback. Failed tab switches preserve the old route, data and tab; retry attempts the intended tab again, including repeated failures. Distinct empty states for screening (including filtered empty), watchlist and AML cases.
- Create screening, watchlist and case, and screening/case review: once the POST is acknowledged, ordinary refresh failure is represented by directory error state, not failed mutation. Close the form as saved and block new creates/decisions while the current workspace read is pending or failed. Session expiry and cancellation retain existing recovery. No automatic replay of write. This only handles acknowledged POST success, not uncertain network outcomes during writes.

## Verification
- 457/457 local Node tests passed, 0 failed/cancelled/skipped/todo; 451 retained + six new. New cases use actual synthetic domain responses, tenant/role denial, malformed collections and context, atomic paired reads, rules-only loading, cancellation, and acknowledged-write refresh separation. Application syntax 77/77, changed MJS syntax checks passed. Syntax is not Next.js build/typecheck.
- Three additional Playwright scenarios prepared, not executed: acknowledged case POST with malformed subsequent GET and exact one-write assertion; repeated failed tab switch then GET retry; partial context JSON followed by read-only retry.
- Target 698 = 457 local + 192 browser + 7 rich + 42 PostgreSQL. Pending 241. No production release approval.

## Limitations
- Scope is Compliance only; other mutations may still conflate write acknowledgement with refresh failure. Existing full collections remain unpaginated; no official screening provider, legal rule, regulatory reporting or new permissions. Client-side abort does not guarantee server computation stops. On initial navigation failure existing workspace recovery still applies.
- No new dependencies, database migration, API, route or financial engine changes. Native router transitions, global dirty-form protection, general component decomposition, other read lifecycle consumers, production build, real browser rendering, PostgreSQL, formal UAT and independent security audit remain open.
