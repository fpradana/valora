# DEV 0.99.2 — visual workspace refinement

## Verified historical baseline
- Windows 0.99.1: 301 unit, 150 standard browser, 7 rich browser, 41 PostgreSQL integration; total 499/499. Run ID `77bbf00c596c4f85b8511189e560e086`. Full-stack SUMMARY and app/PG summaries report same version/run. 171 PNG screenshots (24 rich, 147 standard). Browser reports 0 errors.
- Input QA archive: `2026-12-06T05-36-05-609Z.zip`; historical benchmark 10,120 transactions, scope and integrity PASS. UAT formal remains NOT_RUN.

## Review method and findings
All 171 screenshots were reviewed as six contact sheets, with selected originals reopened at native resolution. This is a triage, not a full per-pixel audit, WCAG certification or visual acceptance. Inventory records exact review level.

| Evidence | Observation | Disposition |
|---|---|---|
| DEV88_Customer_History_Filter.png | Workspace group heading clipped immediately below menu search; possible scroll position or flex compression. History filters, 5-column row and right actions already coherent. | Nonshrinking nav children, top spacing, scroll padding, search focus outline; do not assert scroll clipping eliminated in all states. History layout retained. |
| DEV98_Invoice_Number_Preview.png | Single direction selector fills almost all available width; result separated by excess vertical space and presented as ordinary KV line. | Bounded 300px selector, aligned 44px action, grouped result and notice, persistent polite live status; long value wraps; mobile stacks. |
| DEV13_Import_1366.png | Drop area fills its card, checkbox/link/action align right; top icons and filter caret consistent. | Preserve existing behavior and layout. |
| rich DEV81_wide_report.png | Wide table scroll hint present; first column pinned. Full-page capture shows sticky header/sidebar partway down page. | Do not infer live layout bug from full-page capture. Preserve horizontal scroll. Check live scrolling during later QA. |
| Dashboard, modal, journal and other contact sheets | Consistent palette and hierarchy at thumbnail scale; dense pages require later live visual assessment. | No blanket visual pass. |

## Implementation and verification
- Changed only UI receipt preview JSX, scoped CSS, existing DEV98 browser scenario with layout assertions, version and docs; no API, data model, financial engine, dependencies or migration changes.
- Local regression 301/301, JSX syntax 8/8, acceptance trace PASS. Five Chromium fixture viewports 375,768,900,1366,1680: no page overflow, 44px minimum input/action, long result wraps, last navigation control reachable via focus. Fixture is static HTML reproducing CSS/markup, not a full Next.js application. Optional Python/Playwright script supplied; not an app dependency.
- Browser/PG/Next build/typecheck for 0.99.2 NOT_RUN. Historical 0.99.1 remains stable. Existing browser case expanded without changing test count; target 499. Formal parity unchanged 18/23/114/33; all 218 UAT NOT_RUN. No production readiness claim.
- Next: P0 functional gaps (transaction-bound synthetic underlying document workflow and review detail); avoid misusing CIF/KYC documents as transaction evidence.
