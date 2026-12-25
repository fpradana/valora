# DEV 0.99.75 — Dashboard & transaction wizard polish

Baseline DEV 0.99.74; historical Windows DEV 0.99.73 999/999 PASS, not new acceptance.

## Implemented
- Dashboard KPI band replaces four separate decorative cards; retains all four values, stable order for unknown metrics, responsive two/four columns. Teller prioritizes pending operations and cash; Manager pending and count; Owner volume and count. Compliance and Admin retain their existing indicators. No calculation or scope change.
- Teller quick actions relocated into exchange panel; footer retains simulation warning. Manager review and cash actions placed before status rows; duplicate review shortcut removed from footer. Existing route handlers, access controls, BNS and BNB descriptions retained.
- Wizard separates registration from search/reset, gives next-step guidance adjacent to actions, makes the submit dialog distinct from realization, preserves back/save/continue behavior. Links allocation error to the allocation group via aria-describedby; screen-only summary contrast and numeric styling.
- Deliberately no changes to API, authorization, routing, database, financial engine, dependencies or print layout. No new business acceptance claims.

## Evidence
- Actual local npm test: 720/720 PASS; +5 presentation-logic tests, 0 failed/cancelled/skipped/todo. Exact release gate 720+239+7+42=1008.
- Modified JSX/MJS parsed by TypeScript parser: 4/4 PASS; not a full TypeScript check.
- Chromium representative HTML fixtures with actual CSS: 7 dashboard viewport checks + 2 queue checks; 30 wizard step checks (5x6 viewport sizes), 6 long-amount checks, 6 selection/validation focus checks. All passed. Fixture footer initially duplicated old shortcuts; corrected to reflect source and dashboard checks rerun. Fixture is not the actual Next.js UI, not a full role-by-role interaction audit or WCAG certification.
- Actual Next.js production build, full typecheck, browser regression, PostgreSQL and formal UAT NOT RUN for this version. Historical 999/999 must be revalidated after cumulative changes.

## Next
DEV 0.99.76: customer/KYC directory, profile, evidence and validation UX. Subsequent stock/cash/rates, reporting/compliance/administration, final visual and accessibility review, Windows QA and formal UAT (218 cases).
