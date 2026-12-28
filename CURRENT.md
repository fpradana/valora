# VALORA — CP103D — cash-chain actor, review and orphan-ledger integrity (verified)

- Branch `work/cp101-release-readiness`; exact code/test candidate `b186f1cd6846106c87bba2a5a4c9dbdf2bafed91`.
- CP103A cross-domain operational proof requires active canonical SuperAdmin maker and active canonical in-scope Manager reviewer.
- CP103B: every cash event requires canonical active account, matching actor ID, allowed role and event scope. Role ceilings: Manager/Admin funding; Teller/Manager cash settlement; Teller shift open; Teller/Manager shift close; Teller/Manager/Admin cash reconcile/recount; Manager/Admin variance review.
- CP103C: variance review is included in immutable cash chain. Validate reconciliation link, unique review event, independent reviewer, Manager/Admin role, nonzero variance, allowed decision, reason and event chronology. Non-mutating observation.
- CP103D: detect orphan settlement ledger entries that touch CASH_PHYSICAL when their event is missing. BANK_CLEARING-only legs are intentionally excluded from physical cash chain.
- Exact-SHA baseline 52280895204 SUCCESS: targeted suite 58/58 PASS; consolidated regression 1,637/1,637 PASS; npm build PASS; Production HTTP smoke PASS; TypeScript PASS; QA artifact upload PASS. [Baseline](https://github.com/fpradana/valora/actions/runs/52280895204).
- PostgreSQL matrix 52280818853 SUCCESS 3/3 (cp89/cp91, RBAC74, BANK84), on docs marker 22048; CP103B-D make no DB schema/adapter changes. [PostgreSQL gate](https://github.com/fpradana/valora/actions/runs/52280818853).
- Previous issue: cash chain initially flagged legitimate BANK_CLEARING-only settlement as orphan. Corrected orphan detector to scope settlement orphan checks to ledger lines touching CASH_PHYSICAL; split CASH/BANK tests now pass.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.
- Next: CP104 report/export adversarial integrity and source-to-snapshot consistency; then CP105 PostgreSQL concurrency, backup/restore and recovery.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
