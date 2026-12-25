# DEV 0.3 implementation register

Baseline: original DEV 0.2 ZIP, including origin patch, API, seed and React UI. This is incremental development, not feature parity sign-off.

| Scope / source trace | Implemented in 0.3 | Pending |
|---|---|---|
| QA-001 / TX01 / UX-022–024,040 | Active step save before exit; shared draftStepCommand; no-op when unchanged; atomic synthetic info/checklist; persistence regression | Actual browser regression via QA kit, unsaved navigation protection, incomplete-field draft schema |
| D-02,07,11 / BL-02,03 / UX-014–039 | Keep versioned draft/submit/approval/reservation, add cancel unpaid, idempotency scope and same-page retry key | Rule engine, official threshold, complete exception UI, full physical event policies |
| D-04,12,14 / UX-036,038,039,066 | Preserve split/partial CASH+BANK; actual event evidence, pending BNB cash queue; clearing entries | Bank verification, QRIS/card/e-wallet, receipt timing variants, refunds/chargebacks |
| D-03,05 / UX-047,068–069 | Two balanced clearing lines per actual settlement/funding event; case request/review distinct maker/checker, no auto reversal | Approved HPP, chart of accounts, realized margin, GL, actual refund/return/reversal, period close |
| D-02,15 / UX-056–061,064 | Physical dispatch/in-transit/receive same branch, distinct actors, no negative available, stock event history | Cross-branch authorization, count per denomination, stock reset, maker-checker adjustment |
| D-04 / UX-062–067 | Cash movement, opening/closing shift, balance/variance guard, snapshot, pending BNB | Mandatory shift gate, physical count FX, cash transfer, approval, reconciliation investigation |
| D-07,08,09 / UX-041–047 | Internal scoped CSV with audit event and formula escaping; date filter, invoice preview/print | Full filter matrix, pagination, ZIP/PDF bulk, reporting snapshots, format approval |
| SD-01, physical schema | Scope-bound idempotency, 17 typed relational projections synchronized atomically via Drizzle; FK/unique/check, deferred ledger balance constraint | Canonical normalization, 98 entities, scope RLS/roles, migration and concurrency verification |
| D-19,20 | 49 local tests passed, Playwright kit designed, pg tests added | Real Next build, browser, PostgreSQL, 109 test catalog, complete visual and role UAT |

Decisions D-01–D-20 unchanged OPEN. Financial rules in this increment are simulated proposals. Existing JSONB source is canonical; `valora_finance` is a relational projection only. Previous settlement events are not retrospectively posted; use a fresh synthetic seed for demonstrations. No claim of production readiness.

Source coverage: actual DEV 0.2 ZIP reopened; PRD and Decision Register inspected; architecture/technical specification extracted; technical contract workbook schema deltas/API/validation/permission/lifecycle inspected; V1.6 QA register reviewed. Not all 159 API contracts or all 155 visual states implemented. Earlier Work summary had 33/34 and QA-001; full raw Work files not available in this turn. Exact bug reproduction uses 3 × USD100 × Rp16,250 = Rp4,875,000. No Figma or Codex used.
