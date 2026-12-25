# DEV 0.99.52 — Audit & Underlying Portable Route State

Baseline DEV 0.99.51. DG-14 / UAT-A18 targeted; no formal parity promotion. Synthetic-only checkpoint.

## Implementation
- Audit list now serializes allowlisted sort, page, limit after successful reads, and reads them from URL during refresh/history restoration. Existing GET-only retry retains request parameters. Audit response must match requested page and limit, in addition to previous metadata validation. Existing out-of-range recovery retained. Clicking active audit menu no longer clears filter; new entry from another module starts at defaults.
- Underlying report directory restores upload-date range and page from URL, without persisting free-text search. Applying date filter, reset or pagination updates requested portable URL; errors still use scoped GET retry. Invalid/duplicate URL values are discarded. Parameters restricted to Compliance on UNDERLYING report or underlying snapshot. Snapshot selection preserves portable directory state; changing report clears state. Existing browser Back restores report route and requests fresh metadata. The in-app transaction detail Back button still goes to journal, not underlying.
- Private audit/underlying search values and pagination derived from them are excluded from page URLs. Search is still passed to existing authorized API. This is not a guarantee that infrastructure logs contain no sensitive values. Private search not restored after reload/Back; no browser storage added.
- Existing History API and explicit route tree retained; no native Next router transition change. No automatic preview, snapshot creation, write, or new permission. Underlying URL records applied request (even if GET fails), whereas audit URL changes on successful read.

## Evidence
- 569/569 local tests, no failures/skips; six new tests covering valid/malformed route state, bounds, duplicates, leap date, privacy, role, actual scoped sandbox audit response and GET retry with mismatched pagination. All 563 previous local tests retained.
- App syntax 87/87; browser script syntax checked. Two Playwright scenarios prepared (audit refresh/private search and underlying refresh/Back), NOT RUN. No new visual fixture. Cumulative target 841 = 569 local + 223 browser + 7 rich + 42 PG. Windows QA deferred.
- No dependency, migration, database schema, API contract, financial engine, role changes. Production build, actual browser, PostgreSQL, formal UAT (218 cases), independent security audit NOT RUN. DG-14 remains partial; other module filters, native router, dedicated underlying return action still open. See updated PRD trace.
