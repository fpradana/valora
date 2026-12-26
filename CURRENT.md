# VALORA active context
Branch: work/cp95-cp99

## CP97G + CP98 — browser parity and operational UX candidate

Base `62c97ea82e62a859739b367f1752ef877b83f5ab`; tested implementation `869dc5b4aa6a96ace96f045f5be8c0a723249118`. CP97F verified source `be14b01e0642f4a47ccb7c19830881a48f0d94ba`: 1601/1601, baseline 51972057638 and PG 51972057601 SUCCESS. New batch CI pending.

- Fixed active Classic controller mounting outdated frozen report workspace. `app/components/valora.jsx`, `app/components/editions/feature-page.jsx` now use shared report logic with Classic-only original layout; Purity/Aura remain independent. Frozen Classic files and static demo unchanged. Shared `app/components/operations.jsx` collapses mobile catalog after selecting a report, retaining reopen control. No financial, RBAC or snapshot calculation changes.
- Browser runner `scripts/qa-cp98-reports.mjs`; `tests/v20-classic-entrypoints.test.mjs` updates binding expectation and retains frozen hash/other component checks. Final synthetic rich Playwright browser QA: Classic, Purity, Aura desktop 1366x900 and mobile 390x844 each 10/10 PASS (60/60 total); additional Admin/Owner/Manager state checks 18/18 across editions, zero page errors. Actual 18 XLSX parsed cell-for-cell, 18 actual PDF pages rendered and inspected. Manager scope/stale, Admin TGR LINES, Owner denial and foreign-tenant empty search PASS. Recap recorded/missing USD, pagination and transaction detail opening PASS.
- Remaining report back restoration BLOCKED (browser Back did not return usable search field in 15s; visible journal return from report-origin detail). Exact SINTA columns/layout, calendar interaction, formal UAT NOT_RUN. No full parity claim. CP97 overlay supports 18-140–20-155 without historical fixture promotion.
- Targeted 56/56 PASS; syntax 853/853 PASS; TypeScript PASS; overlay 2/2 PASS after evidence update. Full regression/build/smoke/PG16 pending batch CI. Local browser recovered Turbopack junction resolution issue using webpack; no dependencies installed. Local PG this checkpoint NOT_RUN.
- Evidence `D:/AI/Sandbox/cp98-evidence-complete/` (results.json, PDF contact sheet, screenshots, 18 XLSX/PDF, back-and-tenant.json), `D:/AI/Sandbox/cp98-evidence-extras-final/`, `D:/AI/Sandbox/cp98-targeted.tap`, `cp98-syntax-final.log`, `cp98-tsc.log`, `cp98-complete.log`, `cp98-extras-final.log`. See `docs/checkpoint-v20-97-parity-overlay.md` for detailed per-ID status.

CP92 remains policy-blocked. Production/Commercial HOLD. No main merge. Next: verify batch CI and scope report-origin Back/filter restoration separately.
