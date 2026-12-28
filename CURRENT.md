# VALORA — CP101D — cash + inventory integrity hardening (CI pending)

- Branch `work/cp101-release-readiness`; latest source candidate `937add7033e487a8a6d2d6651c27b14a0b0d8922`.
- CP101B: `src/cash-chain9965.mjs` now validates exact simulation clearing-account pair and `SIMULATION_CLEARING_ONLY` policy for cash funding and cash BNS/BNB settlement events. Added negative regressions; targeted suite passed in baseline run 52272634202 at earlier candidate `d9d126b8f77a029041bef4c1271e0e5ec83bef68`.
- CP101B CI: PostgreSQL matrix run 52272634285 SUCCESS (RBAC74, BANK84, CP89–91). Baseline targeted tests, build, HTTP smoke and TypeScript SUCCESS at earlier candidate. Full consolidated regression in run 52272634202 was still in progress at last poll.
- CP101D finding/fix: stock reconciliation previously validated persisted transfer aggregates but ignored transfer lifecycle events whose aggregate record had been deleted. `src/stock-chain9964.mjs` now marks impacted inventory positions MISMATCH with `ORPHAN_TRANSFER_EVENT`; `src/stock-chain-read9964.mjs` validates this finding shape. Added dispatch-only and dispatched+received aggregate-loss negative cases in `tests/stock-chain9964.test.mjs`.
- Baseline targeted gate now includes both cash-chain and stock-chain suites. New exact-SHA baseline and PostgreSQL batch CI are queued/running after the `[batch-gate]` checkpoint commit.
- Production/Commercial HOLD. No main merge/deployment, real data/funds, accounting-policy invention, or demo work.
- Next: inspect new exact-SHA CI, then continue one bounded inventory/financial integrity defect at a time. Full release gates remain open: 188 manual, 218 UAT, 10 hosting checks, deployed preview/DB, Windows installer lifecycle, and approved financial policy.
