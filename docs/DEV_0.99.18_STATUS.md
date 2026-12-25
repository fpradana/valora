# DEV 0.99.18 — Compliance Entity Deep Links
Source: actual DEV 0.99.17 checkpoint. Simulation only. Last fully verified Windows baseline: DEV 0.99.5, 526/526.

## Changes
- `/workspace/kyc-review/request/:id`: restores the existing masked profile comparison from the authorized KYC worklist, including decided requests; closing returns to the worklist. Decision controls remain explicit and version-checked.
- `/workspace/compliance/screenings/:id`: restores selection from the authorized Compliance worklist and requests current context using the existing scoped GET endpoint. Loading/error/retry states, response ID check, effect cleanup prevents an obsolete fetch from replacing the active selection. No screening decision is executed automatically. Context is current, not historical evidence or clearance.
- `/workspace/compliance/cases/:id`: read-only detail for an authorized synthetic case; shows type, status, indicator, maker, reviewer and review reason. Closing returns to Cases. Review actions remain explicit.
- Route parser and serializer check path shape, type and opaque IDs. Restore rejects missing, duplicate or out-of-scope records in the authorized server response. Role restrictions and server decisions unchanged. No names, identity references, or free-text filters in new routes.
- Sidebar navigation and section changes clear selected entity. Refresh reads worklist and context; does not replay mutation. Existing shared workspace shell and full reload on browser Back/Forward remain.

## Verification
- 409/409 local Node unit/HTTP tests PASS, zero failures or skips (403 previous + 6 new). New tests cover route roundtrip, malformed input, role checks, exact list selection, missing/duplicate IDs, tenant and branch restrictions, masked KYC, read-only compliance and mismatched context response.
- JSX syntax parse 9/9 PASS; browser runner syntax checked. This is not full Next.js typecheck or build.
- Two additional browser scenarios prepared, not run: KYC request refresh; screening and case refresh; no write requests during restore and close. The scenarios use records created by earlier browser regressions, with a synthetic case created explicitly if necessary.
- Target 635 (409 local + 177 browser + 7 rich + 42 PostgreSQL). Release gate target updated. Windows QA deferred as requested; migration 0017 still pending actual PostgreSQL verification. No new dependencies, DB migration, API, or financial-engine changes.

## Remaining
Dedicated document review and CIF-merge detail routes, global URL filter state, native Next.js route segmentation, global dirty-form guard (including browser Back/Forward), default read and stale-response audit across other modules, breadcrumb and tutorial route inventory, visual review in real browser, formal UAT and independent security audit. No production readiness or full SINTA parity assertion.
