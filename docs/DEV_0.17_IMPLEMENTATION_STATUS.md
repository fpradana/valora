# DEV 0.17 — Operational Control & Full-header Sorting
Source: exact DEV 0.16 ZIP; Windows QA 2026-12-05T10-23-35-406Z: 160 backend, 128 browser PG, 11 PG integration; build/typecheck PASS. Simulation only.

| Area | Actual delta | Evidence / remaining |
|---|---|---|
| Sorting | Shared React Table: full header click including padding, right indicator, keyboard native button, aria-sort and focus, hover/active state | JSX parse PASS; two new browser checks prepared (remote/local), rendering NOT_RUN |
| Stock history | Read-only scoped per-denomination movement details, signed quantity, opening imports, date/currency/location/kind API filters | 3 new backend tests PASS; before/after only when recorded, no reconstructed values; browser pending |
| Cash | Reconciliation status, discrepancy count, WIB timestamps, translated headings | Presentation only; no change to balance or reconciliation policy |
| Admin | Search/reset across account, branch, location, rate master and document catalog | UI-only; no changes to role assignment, master lifecycle, company profile or permissions |
| KYC | Localized profile-diff field names; toast pointer-event adjustment | UI rendering pending |
| QA | 163/163 backend local PASS, 7 JSX parse PASS; 130 browser (123 standard + 7 rich) and 11 PG tests prepared | Browser/PG/build/typecheck NOT_RUN in builder |
| Parity | 188 existing steps retained, annotated affected modules, no status promotion | Formal field-by-field/UAT pending |

No financial engine change, dependency change, schema change or gate opening. PostgreSQL JSONB remains canonical with 38 projections; direct SQL query, index/load testing 5000–10000 transactions, deeper administrative and reconciliation workflows remain open. No production readiness claim.
