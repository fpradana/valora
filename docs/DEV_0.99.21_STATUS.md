# DEV 0.99.21 — Tab Read Scope & Default Stock Count History

Simulation only. Continued from exact DEV 0.99.20 ZIP. Last fully verified Windows baseline remains 0.99.5 (526/526). User deferred Windows QA until cumulative checkpoint.

## Implemented
- Stock position/count/opening requests base stock only, not transfer and mutation directories. Transfer/history tabs request the corresponding directory. Sidebar entry selects default tab; deep link restoration and reload explicitly use target/current tab. Preserve hidden component instances to avoid discarding existing stock count/opening input on tab switch.
- Cash loads balance, shift and reconciliation summary dependencies on every tab. Pending cash queue fetched only when opening pending tab. Removed duplicate unpaged cash movement read; movement directory still uses its existing server-paginated endpoint. Branch/location filter choices for movements now use scoped cash accounts instead of scanning all historical movements. This assumes account records continue to be retained; legacy orphaned locations would require a dedicated filter-options endpoint.
- Stock physical-count history reads automatically when count tab opens or selected branch/location changes. Loading, retry and error states distinguish fetch errors from no rows. Latest-only generation guard prevents previous history reads from updating the selected directory. Explicit history button, filters and pagination retained. Physical count preview and recording remain explicit actions. No financial mutations added on navigation.
- No dependency, API, financial engine or schema changes. Existing role/scope checks remain server-side.

## Evidence
- 427/427 Node tests PASS (421 retained + 6 new). No skips or failures. New tests cover tab read plans, selected paths, error propagation, scope parameter precedence, and stale result guard. These are unit-level checks, not evidence of actual browser request counts.
- 73/73 app files parser syntax verification; browser runner syntax checked. Not a Next.js build/typecheck.
- One browser scenario prepared for request paths across stock/cash tabs and automatic count history. NOT_RUN. Target cumulative 658 checks = 427 local + 182 browser + 7 rich + 42 PG.

## Limitations / next
Not an application-wide tab read rewrite. Cash still reads full shift and reconciliation collections for summary and reference UI; admin, reporting, compliance and dashboard still need dependency inventory. Stock count preview and opening stock eligibility retain explicit actions; native router transitions, route-specific components, global unsaved changes and other component-local race protections are pending. No automatic request abortion. Actual Next.js/browser/PG integration, migration 0017, UAT, SINTA parity, security and D-01–D-20 remain unverified/open. Do not use for production.
