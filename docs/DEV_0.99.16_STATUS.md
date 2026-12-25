# DEV 0.99.16 — Review Deep Links & Safe List State

Source baseline DEV 0.99.15, continuation of user's routing/default-data overhaul. Last complete Windows evidence remains DEV 0.99.5 (526/526). Synthetic only.

## Implemented
- `/workspace/review/:id/detail` and `/workspace/review/:id/invoice` preserve review origin across refresh/deep links. Review capability required; existing API scope checks remain authoritative. Previous `/workspace/journal/:id/detail` and invoice routes remain supported. Review-to-detail-to-invoice-to-review restores structured filters/page/sort; same in-memory session still preserves private free-text search.
- Applied journal/review list state is encoded in URL only from successful server reads. Allowlisted enums, ISO calendar dates, currency code (journal only), page, limit, sort; archive dates only on archive route. Defaults omitted. Duplicate query keys, malformed values and unknown keys ignored, invalid/reversed date pairs omitted. Server result page (clamped by server) and sort used in URL. Refresh and browser history restoration read current data rather than replay mutations.
- Free-text searches (may contain names, CIFs, receipt identifiers) are deliberately excluded from URLs and storage. If search is applied, page resets to 1 in shareable URL to avoid restoring a page of a different population. After reload free-text search is empty; no claim of exact private-search restoration. Structured dates/status may still be business-sensitive: share only in authorized internal contexts.
- Wizard registered representative directory: default fetch and explicit search/reset use one request effect with cleanup; input typing no longer erases applied list, distinct loading/error/retry/no results; selection no longer clears list; registration reloads filtered directory, customer/representation change clears previous query and candidates. No permission change, registration remains explicit. This is scoped to this directory, not an app-wide cancellation solution.

## Verification
- 397/397 local unit/HTTP PASS (391 prior + 6 new). No failures/skips/cancellations. Log `test-results-dev9916.txt`. Nine JSX files parsed with TypeScript parser; no syntax diagnostics. This is not full Next build or TypeScript typecheck.
- Browser test added: review route direct link, refresh detail/nota, structured filter restored, no free-text URL disclosure, zero API mutation, unchanged transaction. Total planned 173 standard + 7 rich + 42 PG = 619 cumulative including local 397. Browser test syntax checked, not executed. No dependencies installed here. Actual browser Back/Forward still reloads workspace per 0.99.15.
- No financial engine/schema/dependency change, migration 0017 still pending live PostgreSQL verification.

## Remaining
Dedicated import batch/report snapshot/KYC review/screening/case routes; query state for customers/audit/reports and other lists; unsaved changes across sidebar and forms; systematic stale response cancellation; native Next segmented pages; consistent page loading/error/empty states; route-based help/tutorial. Source inspection and local tests do not prove visual UX or SINTA parity. Formal UAT, D-01–D-20, independent security and production readiness remain open. Windows QA deferred by user.
