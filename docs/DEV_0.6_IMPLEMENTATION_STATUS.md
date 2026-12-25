# DEV 0.6 — parity increment & visual refinement

## QA baseline (actual Windows DEV 0.5)
- 83/83 backend; build, TypeScript, isolated health PASS.
- 86/88 Playwright, 0 console/HTTP errors. CSV/XLSX browser parser, favicon, QA-001, V03-001, all navigations and role login pass. Two FAIL: admin Cabang select timeout, logout intercepted by open dialog. No PostgreSQL test.

| Scope | Implementation in 0.6 | Verification / remaining |
|---|---|---|
| Admin form | Explicit select/input accessible name, named dialog, dialog-scoped combobox locator | JSX parse; Windows browser rerun required |
| QA cascade | Screenshot FAIL then Escape cleanup, failure retained; logout still checks 401 | QA script syntax; browser not executed |
| UX global | Grouped nav/search with aria-current, compact density, forest/ivory palette, typography, button/card/table/dialog/form states, responsive CSS | CSS parse, JSX transpile; visual UAT required |
| Dashboard | KPI hierarchy, proportional donut, WIB timestamp, authentic data | Source implemented; no invented history or profit |
| UX-011 | Scoped read-only rate board and local filter | Existing rate endpoint unchanged; Playwright added |
| Inventory | Currency/location/denomination/grade filter, low-only, semantic badge | Existing scope unchanged; Playwright added |
| Audit | Local search event/actor/unit, no new data exposure | JSX transpile |
| UX-038 | Reason adjacent to disabled handover; disable repeated handover | UI only; domain conditions preserved |
| Reporting | Branch filter checked on backend, applies across sources; report definition version 2 | Tests pass; old snapshots remain unchanged |
| Admin | Rename branch and location with expected previous name; IDs/saldo unchanged; audit | Unit test pass; new browser check |
| DB | Migration 0004: reconciliation projection, composite scope FK, variance constraint, index; 30 projections | Projection/codec test pass; actual SQL not run |
| QA | 87 unit/domain/HTTP, four optional PG tests, 3 additional browser scenarios and expanded Admin/Owner tests | 87/87 locally, four PG SKIP; browser/build not run |

## Parity backlog (not equivalent to full SINTA parity)
- KYC: real document vault, secure document access, retention, complete official identity schema, automatic watchlist feed still unavailable.
- Financial: canonical database instead of JSONB transitional, approved cost basis/HPP/GL/reversal/refund, mandatory shift controls, actual provider integration and exception approvals remain gated.
- Import: review-required draft only; historical import/replay, candidate CIF, official file schema, exception policies pending.
- Reports: all 14 internal definitions retained; detailed official output schema, LKU opening/closing balances, regulatory submission/receipts/corrections, export approval and reporting periods pending.
- Administration: custom permission assignment, reassignment, master lifecycle, invoice numbering configuration and policies not finalized.
- Security: MFA, RLS, retention/legal hold, load/concurrency and independent UAT pending. All D-01–D-20 open.

Development choices: no new dependency, no paid service, no Figma/Codex/Work. Preserve simulation-only mode and existing domain engine. Full 211-page parity re-audit not performed in this increment. Static preview attempt used source markup and seed data, but Chromium timed out; no visual screenshot claimed. No user data included in archive.
