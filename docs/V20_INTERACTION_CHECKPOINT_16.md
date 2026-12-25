# VALORA V2.0 — ChatGPT checkpoint 16

Incremental from CP15. Build identity `0.99.139-ui.22` retained. No new Figma contexts; 82 direct references remain recorded. No API, database schema, RBAC or financial calculation changes. These batches apply to shared routing and directory reads in all three themes.

## Batch 45 — Route and breadcrumb integrity
Malformed non-string paths and prototype-named segments now return the invalid-route result rather than throwing from a section lookup. Wizard path construction requires an integer step in the existing step range, and breadcrumbs use own properties of the known route registry. No new dedicated workflow routes were added.

## Batch 46 — Directory response consistency
Customer, journal and review paged lists now reject duplicate record IDs, page sizes outside the server's 1–100 contract, mismatched requested sort or size, and a page that is not the requested or correctly server-clamped page. Existing directory feedback and retry remain read-only. The server's existing clamp behavior after filtered data shrinks is preserved. This does not validate every row field or replace server scope checks.

## Batch 47 — Portable list URL state
When restoring an externally supplied legacy URL with nonempty private list filters, the shared parser drops the nonportable page offset along with the private criteria. Safe sort, limit, archive context and other allowlisted filters are preserved. This prevents restoring page offsets belonging to filters that will not be reapplied. It is not a guarantee that externally pasted private URLs never appear in browser history before canonicalization.

## Verification
- Targeted suite: 48/48 including six new behavioral tests. Full unit/HTTP: 1151/1151, as recorded by the existing synthetic preflight runner; no skipped, cancelled, failed or todo.
- Synthetic release preflight: seven stages passed (unit, performance, seed-standard, standard-integrity, seed-rich, rich-integrity and cleanup). This is not production release authorization. Local Next.js, TypeScript dependency and Playwright are absent; global TypeScript was used for syntax checks only.
- Source syntax: 651/651. Frozen Classic directories/bundles: 37 files byte-identical to CP15. Logs under `docs/checkpoint-v20-16-evidence/`.
- No new screenshots, runtime build, browser test or PostgreSQL test were executed. Dedicated workflow routes and rendered Figma V2.0 parity remain incomplete. No formal UAT or production approval.

## Next acceptance gate
Run a local dependency-complete build, Playwright and PostgreSQL integration tests. Verify malformed deep links fall back normally and breadcrumb labels remain readable, legacy URL page resets, actual page clamp after deletion/archival, failed and repeated read retry, sorting and pagination on customer, journal and review lists across Classic, Purity and Aura. Record real screenshots and inspect mounted field-level errors and recovery states; do not treat this checkpoint as a production release.
