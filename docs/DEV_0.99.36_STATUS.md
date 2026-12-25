# DEV 0.99.36 — Customer Workspace & Return Context

## Scope
- Cumulative checkpoint from 0.99.35. Extract customer directory and customer detail presentation into `app/components/customer-workspace.jsx`. Existing callbacks, permissions, exports, and shared API client are retained. No duplicate authentication or mutation client.
- Customer and journal draft filter state are now independent. Their applied filters and server pagination remain independent as before.
- Customer detail links carry the allowlisted applied list context (type, archive mode, KYC/document status, registration date range, sort, page, limit). All three customer tabs retain the portable context. Reload canonicalizes it; explicit Kembali fetches the list again and restores those controls, using the server-clamped page. A direct detail link without context returns to default list.
- Private name/CIF searches, birth dates, nationality, occupation and region are intentionally not in detail or list URLs; a page derived from such filters is omitted. They must be re-entered on explicit return or after refresh. URL privacy does not imply infrastructure/API request log redaction. Untrusted values typed manually in an address may exist in browser history before canonicalization.
- Profile detail read rejects a missing/mismatched customer ID before requesting optional KYC. Tab switching and explicit back consult the existing navigation guard.
- `valora.jsx` 60,320 -> 54,738 bytes (9.25% reduction); new presentation 8,382 bytes. Not bundle or runtime performance evidence.

## Verification
- Local npm test: 518/518, 0 failures/skipped/cancelled. Six new tests for route context across all tabs, default context, private filter exclusion, invalid/duplicate/foreign URL parameters, wrong detail ID, and real seeded scoped list reads with page clamping/no mutation.
- Syntax parser: 86/86 JSX/TSX/TS application files. Browser script passes node --check. Target 772 total: 518 local, 205 browser, 7 rich, 42 PG. One new browser scenario prepared, not run (detail refresh/tab/return context, GET-only). 254 checks deferred. Windows full baseline remains 0.99.5, 526/526.
- No dependency, schema, business API, financial engine or authorization changes.

## Remaining limitations
- Shared shell remains; native router transitions and actual route-owned components/data remain pending. Explicit Kembali preserves portable applied filters only, not private or unsubmitted filters. Customer history to transaction detail remains existing journal routing. Scope remains server-authoritative; UI guard is not access control.
- Production Next.js build, full typecheck, browser, PostgreSQL, formal UAT and independent security audit not run. Next priority: remaining transaction detail decomposition and route/visual consolidation; plan cumulative integration QA before release acceptance.
- Targeted unresolved-identifier check caught a remaining CustomerHistory88 reference in the transaction detail; restored the shared import, reran targeted check (no unresolved identifiers) and full 518-test regression. This is not a full typecheck.
