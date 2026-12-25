# VALORA DEV 0.99.20 — History Navigation & Read Lifecycle

Simulation only. Source: exact DEV 0.99.19 ZIP. Last fully verified Windows baseline remains DEV 0.99.5 (526/526). Windows QA deferred by user.

## Implemented
- Replace the explicit `location.reload()` popstate handler with serialized asynchronous restoration inside the existing authenticated client shell. Each history target captures pathname/query/index. A queue coalesces pending targets; superseded responses cannot commit the canonical URL or reveal the workspace. The loading cover hides old/partially restored data; failed latest reads enter the existing recovery screen.
- Restore via existing capability check and scoped read APIs. No draft creation, settlement, confirmation, approval or snapshot replay. Reset route-local entity state and unpersisted directory filters, with journal/review safe URL query restoration retained. Invalidate pending restoration on session reset.
- Track app-owned history positions. Reject traversal during an active ordinary operation; prompt for dirty wizard or open shared form. Reverse a known history delta on cancellation; unknown history positions use replaceState fallback (may replace the traversed slot). Cross-document history remains browser-managed. This is not a comprehensive unsaved-changes guard for all editors.
- Preserve explicit Next.js route tree, existing APIs and financial controls. Internal route writes still use History API, not router.push/replace. Business components are still shared; endpoint loading remains module-scoped, not fully tab-scoped. Serial queue does not abort in-flight fetches and not all component-local requests use it.

## Evidence
- Node suite 421/421 PASS, 0 failures or skips (415 existing + 6 new history helper/queue checks).
- TypeScript parser syntax check 73/73 app files; Node syntax check browser runner. Not production build or typecheck.
- Three new browser checks prepared: no full document reload/no session re-fetch on same-document Back/Forward, cancel navigation with open form, and delayed response/rapid Back coalescing. NOT_RUN. Target 651 checks (421 local + 181 browser + 7 rich + 42 PostgreSQL).
- Next.js/Playwright/PG unavailable in this builder. Real integration with Next App Router and custom history state is unverified. Migration 0017 remains pending actual PG verification. No changes to dependencies, database schema, API or financial engine.

## Next
Native router transitions and actual per-route components/loaders; tab-specific read inventory; consistent loading/empty/error states; safe filter persistence in remaining modules; all-editor dirty guard; cancellation/epoch handling of remaining component-local fetches; cumulative browser/build/PG QA; formal UAT, full parity, independent security and D-01–D-20 remain open.
