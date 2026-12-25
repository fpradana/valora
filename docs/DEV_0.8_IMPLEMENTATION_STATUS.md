# DEV 0.8 — implementation & release boundary

Baseline DEV 0.7 Windows: 99/99 backend, 100/100 browser, 0 errors, 91 screenshots. New local: 107/107, rich seed invariant PASS, five PG checks skipped. No Next dependencies available for build or browser execution here. No production sign-off.

| Domain | Increment | Evidence |
|---|---|---|
| Transactions | SELF/REPRESENTATIVE/COURIER, synthetic ref and mandatory review/checklist | domain.mjs, Wizard, parity08.test.mjs |
| Administration | Account assignment expected_version, scoped role/location, active work guard, session revoke, audit | operations.mjs, AdminWorkspace, parity08.test.mjs |
| Invoice | Plain text title/footer, issued snapshot version frozen, preview no counter | operations.mjs, domain.mjs, projection, parity08.test.mjs |
| KYC | Age/freshness hints (180 days demo, not policy), version/reviewer history | compliance.mjs, compliance.jsx |
| Reports | 14 internal definitions v3, v2 compatibility, scope and snapshot | report-detail.mjs, operations.mjs, parity08.test.mjs |
| Rich seed | 84 historic synthetic events via isolated clock, 18 today, 3 branches, 44 shifts | rich-seed.mjs, seed-demo.mjs, validate-rich-seed.mjs, seed-validation.txt |
| UI | Compact dashboard, daily business-date chart, report toolbar, modal density, representation, invoice preview | app/components, app layout styles; previous screenshot review only |
| Backup | Missing state and missing archive friendly error, no overwrite | backup-local.mjs |
| Database | 31 typed projection tables; invoice template and assignment metadata | migration 0006, relational-projection.mjs; PG untested |
| QA | 107 actual local checks, 101 browser checks prepared, separate rich-seed validation | scripts/run-qa.mjs, qa-browser.mjs |

## Not closed / policy blocked
- Full enterprise company profile, license and bank account master; currency favorites; customer/stocks import/export; document type catalog and file vault; additional payment methods beyond cash/bank.
- Review field edits, complete customer/transaction drilldown, invoice ZIP, exact Excel/PDF report formats, LKU opening stock and monthly editor, official rule calculations and regulator payload/acknowledgement.
- Reset counter and official invoice format (policy); final accounting/HPP, reversal/refund and historical import (policy); all D-01–20 OPEN. Rich seed is an explicitly isolated offline fixture, not historical import permission.
- Custom roles, reset other user password, MFA/recovery, full SQL pagination, canonical 98 entities, RLS, penetration and performance verification against real PG. JSONB remains source of truth. No real identities or financial activity.

## Visual verification
Reviewed contact sheets of 91 DEV 0.7 screenshots: dashboard density/vertical clipping, empty historic chart, repeated role metrics, import layout, journal, KYC forms. Changed CSS and component composition; 15-day data now supports meaningful charts. Do not treat diagrams or code as a screenshot of DEV 0.8. Compare actual viewport 1680×960/1366×768, all roles, with rich seed separately. Existing QA baseline preserves 18 transactions for deterministic regression. No pixel parity claim.

## Source audit
Manual SINTA 211 pages; existing workbook 188 mapped guide pages / 31 modules; PRD v0.2, business logic v0.1, Decision Register, technical contracts, source DEV 0.7. CSV triage uses original IDs, titles and page numbers, checks module availability against code. Not a complete field-by-field screen audit or regulator/legal validation. See SINTA_FEATURE_PARITY_SUMMARY.md. All 188 formal sign-offs remain pending.
