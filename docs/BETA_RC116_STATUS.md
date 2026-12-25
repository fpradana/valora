# VALORA BETA 0.1 — build 0.99.116

Cumulative shared UI refinement from 0.99.115. User requested final Windows QA only after beta development is complete.

## Implemented
- Shared local table pagination resets to page 1 on a filter identity change, even if result count is unchanged, retains chosen rows-per-page and sorting, and clamps on shrink. Dynamic pageSize changes are respected. Current remote page size is represented in selector options. Empty stale remote pages retain recovery navigation even when total falls to zero.
- Filter identities wired to account, branch, counter, rate master, bank, inventory and rate workspace tables. No changes to server filtering or financial values.
- Shared validation summary counts only actual messages, focuses the first reachable error field, falls back to a focusable error summary when fields are unavailable. Mobile feedback controls wrap, long text breaks, reduced-motion preference respected, sticky table header scroll padding.
- Feedback inbox validates basic response envelope, recovers stale last pages with GET, clears unusable rows on failed reads, differentiates acknowledged status mutation from failed refresh and instructs GET retry only. Extended existing BETA1 browser test with a malformed GET after successful POST and one-mutation assertion. Browser test not executed.
- Replaced stale RC Prep 11 label with stable release-preparation label. Historical feedback release/version values are untouched.

## Evidence
Six new tests; 195/195 combined targeted tests (all beta tests plus selected routing, lifecycle, accessibility, administration and rate workspace suites). All 34 component JSX files syntax parsed. JS syntax checks. ZIP integrity verified after packaging. Target 936 unit/HTTP + 258 browser + 7 rich + 48 PostgreSQL + 16 security = 1265. Stable full-stack baseline remains 0.99.99 (1160/1160). No full regression, production build, semantic TypeScript check, browser or actual PostgreSQL verification on this build. No schema, dependency or financial engine changes.

## Remaining blockers
No new full-resolution visual audit or browser render; these are source-level refinements. SINTA retained register unchanged (188 steps, no unsupported promotion). Remaining operational/administrative acceptance, formal UAT, final visual acceptance, beta distribution package and hosted browser acceptance. Official regulator formats/integrations remain restricted. Domain, trusted public TLS and host not configured. Final QA deferred as requested. Not ready for public deployment.
