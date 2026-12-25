# VALORA DEV 0.99.19 — Explicit Route Tree & Breadcrumb

Source: exact DEV 0.99.18 source ZIP. Last fully verified Windows baseline: 0.99.5 (526/526). This checkpoint is simulation only. No production approval. Windows QA intentionally deferred.

## Actual implementation
- Moved root page and workspace entries into one App Router route group `(workspace)` with a single shared layout containing Valora. Replaced the optional catch-all with 59 explicit workspace patterns (including `/workspace`, 17 menu routes and nested tabs/wizard/entity routes). A nonoptional fallback handles unknown paths through existing authenticated recovery; this is not a server HTTP 404 contract.
- The pages are route entry points; business UI and data fetching still reside in the existing shared client shell. Existing `history.pushState/replaceState` and Back/Forward reload behavior intentionally retained. This does NOT implement Next router push/replace transitions or route-specific RSC data fetching.
- Breadcrumb reflects committed route (module, wizard step, detail, entity or tab) and uses semantic navigation/aria-current, no raw entity IDs or private filters. Responsive CSS reduces the visible trail on narrow widths. It is a location indicator, not clickable navigation.
- Generated route inventory for tutorial authors: patterns, required capability, breadcrumb. Actual entity IDs remain opaque and authorization continues via existing route checks and scoped API. No changes to API, financial engine, dependencies, or migration.

## Evidence
- Local Node test suite: 415/415 pass, zero failures and skips (409 previous + 6). New tests cover file tree consistency, route parser and capability, single shared layout, wizard/review context breadcrumbs, privacy and invalid fallback.
- TypeScript parser syntax check: 73/73 app JSX/TS/TSX source files, no parse errors. Node browser runner and route module syntax checked. Not a full typecheck or Next.js build.
- One new Playwright check prepared for direct legal route, breadcrumb, navigation to customers, Back, invalid route recovery and no mutating API calls during navigation. NOT_RUN.
- Target cumulative QA 642 (415 unit/HTTP, 178 browser, 7 rich, 42 PG). Next.js dependency unavailable in builder; no actual build, browser or PostgreSQL result. Migration 0017 remains unverified against actual PG.

## Remaining
Native router-driven transitions, Back/Forward without full reload, route-specific component/data lifecycle, dirty-form guard across all editors, stale-response prevention across all modules, persisted safe filters, and remaining review document/CIF merge routes. Breadcrumb and responsive layout require visual verification. Formal UAT, complete SINTA parity, independent security and D-01–D-20 sign-off remain open.
