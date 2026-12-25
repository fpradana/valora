# DEV 0.99.8 — Operational form contracts & dependent choices

Source checkpoint: DEV 0.99.7. Last fully verified Windows baseline DEV 0.99.5 (526/526). User requested cumulative Windows QA, so no intermediate manual run requested. SIMULATION ONLY.

| Actual change | Source / verification | Boundaries |
|---|---|---|
| Shared modal resolves conditional fields, dynamically scoped options and field-level preflight; clears stale target when parent changes | `operational-preflight998.mjs`, `form-validation993.mjs`, `FormDialog`; helper tests | Explicit descriptors only; other forms unchanged; React E2E pending |
| Cash movement positive integer, current snapshot withdrawal maximum, reason/evidence length; count/recount accepts zero; opening/closing shift exact snapshot check | `finance.jsx`; `finance.mjs` amount, str and shift contracts; `domain.mjs` cash/reconcile; `cash-review74.mjs` | Snapshot hints can become stale; server remains authoritative; no override of pending transaction or shift scope checks |
| Transfer source requires available stock and other matching rate position; destination within same branch and rate, reset on source changes; precise quantity limit. Empty source state explained | `StockTools`; matches `financeWrite` stock/transfers scope and reserve guard | No cross-branch transfer or posting policy changes; maker-checker unchanged; browser testing pending |
| Stock adjustment checks positive integer; REMOVE limited to available stock; reason and evidence max 200 | `valora.jsx`, `domain.mjs` stock adjust | Server still validates active rate, actual physical stock, reservation and authorization |
| User creation/assignment requires active branch for Teller/Manager, active matching location for Teller; Owner/Compliance tenant scope hides location and branch; obsolete values cleared | `AdminWorkspace`, `operationWrite` create/assignment | No new roles, changes to permission matrix or new credential policy; current server requires 16–128 chars for admin create/reset, 12–128 self-change |
| Admin master currency, denomination, grade, buy/sell numeric bounds and sell >= buy; username and name bounds, password lengths | `operations.jsx`, existing admin/rates and accounts endpoints | Duplicate/stale/master status remain server checked; no new exchange rate rule |
| Inline range errors for cash history and stock event history; invalid stock range count shown as dash rather than 0 | `finance.jsx`, `cash-history72.mjs`, `stock-history54.mjs` | Validity and data scope unchanged |

## Evidence
- Local `npm test`: 348/348 pass, no failures, skipped, cancelled or todo; +9 helper/contract tests. Earlier 339 tests retained. See `test-results-dev998.txt`.
- TypeScript parser JSX 8/8; `node --check scripts/qa-browser.mjs` pass. Parser check is not semantic typecheck or Next.js build.
- 2 added browser scenarios prepared, covering role/cab/loket visibility and cash withdrawal preflight with no POST / unchanged balance. NOT_RUN. Existing tests not removed. Target 559 = 348 + 163 + 7 + 41. Updated strict release target.
- Full Windows QA, actual React screenshots, build, TypeScript semantic check, PostgreSQL, scale, restore all NOT_RUN for 0.99.6–0.99.8. No schema or dependency change, server financial engine unchanged. No production readiness claimed.
- PRD post-audit FR-02 account scope, operational stock/cash requirements and quality goals remain the design baseline; current exact source contracts are authority for simulated field preflight. No comprehensive new manual/PRD audit or formal UAT execution. Historical 188-step register unchanged; 218 formal scenarios NOT_RUN, D-01–20 OPEN. This increment does not promote any parity row.

## Next gap
Reopen exact relevant SINTA manual sections for document underlying report, review workflow and consolidation detail before implementing functional changes. Continue KYC and administration preflight, full browser accessibility/visual audit and cumulative release evidence. Do not replace authorized workflow or regulatory/accounting sign-off with UI validation.
