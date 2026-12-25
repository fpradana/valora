# DEV 0.99.13 — Administrative Profile & History
Simulation only. Cumulative source DEV 0.99.12. Last full Windows QA DEV 0.99.5 (526/526). Windows QA deferred by user.

## Implemented
- Admin-only GET `admin/master-history` returns all three administrative master event types in reverse append order, 12 rows by default (1–100 per page), filter by event kind and inclusive WIB dates (one-sided range allowed). Rejects unknown filters, bad dates, invalid pagination. Tenant-scoped, read-only, projected metadata only; no contact or identity values. Existing `admin/legal-bank` response and 50-row summary contract preserved for existing clients. Uses existing canonical adapter, not native SQL pagination or a new table/index.
- History panel now reads the complete directory with paging, event/date filters, loading/error and explicit retry. Old results cleared during new query and stale asynchronous responses ignored. Friendly Indonesian event labels for legal and bank changes.
- Company fields receive per-field synthetic name/reference/domain validation; coordinates must be paired and respect latitude/longitude bounds, precision. Permit fields enforce existing DEMO reference and date ordering rules inline (no new rules for KPMiU). Existing bank reference locked during edit; duplicate reference checked during creation; owner field preflight; reload action on failed initial profile read. Server optimistic version and validation remain authoritative.

## Evidence
- Full `node --test tests/*.test.mjs`: 379/379 PASS, 0 fail/cancel/skip/todo. Six added tests: >50 history rows and paging; date boundary/tenant/role/projection; malformed filters; profile input; coordinate/date contracts; event labels. All 373 earlier tests retained. Nine JSX files parse cleanly using TypeScript parser; browser script syntax check passed. This is not a full TypeScript typecheck.
- One additional browser scenario prepared: invalid company fields without POST, filter history and verify no mutation. NOT_RUN. Target 597 = 379 local + 169 browser + 7 rich + 42 PG. Release gate updated.
- Next.js build, full typecheck, Playwright, actual PostgreSQL and migration 0017 verification NOT_RUN. No new migration/dependency, financial posting logic, or role privilege expansion. Formal UAT and independent security audit still open.

## Trace and limits
PRD v0.2 FR-03, SINTA manual pp.11–17 reviewed: identity, immutable company code, contact/location, permit fields, bank references/methods. Existing implementation uses immutable tenant code, synthetic profile/permits/references, separate save operations. Map/pin workflow, real bank and license verification, official bank directory and production integration are not implemented. No compliance policy approval, no claim of full parity. D-01–D-20 remain open. No new BO registry in this checkpoint. No independent rendered visual audit of this version.
