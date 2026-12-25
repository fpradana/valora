# DEV 0.99.35 — Journal Worklist & Customer Route State

## Scope
- Cumulative checkpoint from 0.99.34. Extract shared journal/review presentation into `app/components/journal-worklist.jsx` with existing client, callbacks, authorization, filters, exports, and table actions injected. No independent authentication or mutation client.
- Customer directory URL now roundtrips allowlisted type, archive mode, KYC status, document status, registration dates, sort, page and limit. Defaults omitted. Name/CIF search, nationality, occupation, region, birth dates and arbitrary values are not serialized. Page is omitted if private filters are applied. The server remains authoritative for scope and page clamping.
- Direct reload and browser history restore customer controls and data from the safe URL. Customer profile links still do not carry list state themselves; browser history does. Private criteria must be entered again after refresh. A manually typed URL containing private values can still appear in browser history before canonicalization.
- Journal menu entry uses its own last applied journal state rather than shared customer filter input. Customer menu entry resets to its active directory defaults. Newly created customer refresh retains the previously applied directory query, so new rows outside that query will not appear until the filter changes. No change to export policy.
- `valora.jsx` reduced from 67,626 to 60,320 bytes (10.80%); extracted journal/worklist 9,544 bytes. Source size, not bundle size or runtime performance.

## Verification
- Local `npm test`: 512/512 passed, no failures/skips/cancellations. Six new tests for URL roundtrip, privacy exclusion, malformed and duplicate parameters, default state, domain-specific allowlists, actual seeded scoped server pagination and read-only invariants.
- Application parser: 85/85 JSX/TSX/TS source files. Extracted component checked for unresolved identifiers with TypeScript; not a full typecheck. Browser QA script passes `node --check`.
- Browser: 204 prepared scenarios (one new), not run. Rich dashboard 7 and PG integration 42 not run. Target cumulative 765; 253 deferred. Windows baseline remains 0.99.5, 526/526.
- No new dependencies, migrations, business API changes, financial engine or authorization changes. No release acceptance.

## Limitations and next priorities
- Native Next.js router transitions, customer directory presentation decomposition, other list-state persistence, full unsaved-change protection, and cross-tab operation recovery remain pending. Privacy policy is restricted to route URL serialization; GET query strings still carry filters required by the API. No new guarantee about infrastructure logging.
- Production build, browser rendering, full typecheck, PostgreSQL, formal UAT and independent security audit not verified. Next priority: extract remaining customer presentation and isolate filter state, then consolidate actual UI and routing QA.
