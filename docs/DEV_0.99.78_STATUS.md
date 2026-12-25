# DEV 0.99.78 — Reporting, Monitoring & Analytical Workspace Polish

Baseline: exact DEV 0.99.77 source ZIP. Historical Windows baseline DEV 0.99.73: 999/999 automated tests PASS, not acceptance for this release.

## Changes
- Compact shared report catalog; preserve existing search, access scope, report selection and all 14 definitions. Report date/direction filters moved before optional report-specific parameters; action labels and event handlers preserved. Parameter grid, detail controls, metadata and metric band refined.
- Preview/snapshot displays effective known filter fields from server result (including normalized dates and codes), not the editable filter state. Unspecified filters and unrelated metadata are not invented. Exact integer formatting preserves zero and large amounts; missing metrics use a dash. No changes to report rows, filters submitted to API, fingerprint, definitions, policy, exports or immutable snapshots.
- Monitoring shows applied date/scope/direction context and visible branch counts. Empty branch searches receive explicit feedback. Historical charts expose peak and zero state, keyboard-focusable scrolling groups; count bars now occupy a fixed 120px plot with no CSS cap that would distort proportions. Nominal stacked bars share the same plot height. All days and detailed tables retained. Scope, underlying ranking and validated response contracts unchanged.
- Responsive metric bands and 44px minimum monitor controls; existing filter and drill-down behaviors preserved.

## Verification
- npm test: 735/735 PASS (+5 tests), zero failed, skipped, cancelled or todo. Release gate target synced (735 + 239 + 7 + 42 = 1023); testLogCount verified against actual log. Package and runtime version both 0.99.78.
- TypeScript parser syntax check: 6 changed JSX/MJS files PASS; not full typecheck.
- Chromium fixture: 54/54 combinations (6 report states, 3 monitoring states × six viewport widths: 375, 600, 768, 900, 1366, 1680). Checked document/panel overflow, control heights, dropdown padding, metrics, parameter wrapping, count heights 120/60/0 px, nominal stack height, keyboard focus, zero state and 366-day local scroll. First run failed 44px control check; CSS corrected and final rerun passed. Fixture uses synthetic markup/data with actual CSS; not actual Next.js render. Screenshots are stress-test fixtures, not production data.
- Full production build, full typecheck, 239 main browser cases, 7 rich browser cases, 42 PostgreSQL cases and 218 formal UAT cases NOT RUN for this version. No new dependency, DB schema, API, financial formula, authorization or routing changes. No formal WCAG or regulatory acceptance.

Next: Administration & Compliance Workspace Polish, then final accessibility and cumulative Windows QA.
