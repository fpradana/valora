# VALORA — CP103D — cash-chain actor, review and orphan-ledger integrity

- Branch `work/cp101-release-readiness`; exact candidate `db49237d5e37e43c5ff9dc6dca639714b35905af`.
- CP103A cross-domain operational proof now requires active canonical SuperAdmin maker and active canonical in-scope Manager reviewer. Full regression previously passed at CP103A exact SHA: baseline 52278581390 SUCCESS; PostgreSQL matrix 52278581475 SUCCESS (3/3).
- CP103B cash-chain actor integrity: every cash event requires canonical active account, matching actor ID, allowed role and event scope. Role ceilings: Manager/Admin for funding, Teller/Manager for cash settlement, Teller for shift open, Teller/Manager for shift close, Teller/Manager/Admin for cash reconcile/recount, Manager/Admin for variance review.
- CP103C variance review is now included in the immutable cash chain. Validate exact reconciliation link, unique review event, independent reviewer, Manager/Admin role, nonzero variance, allowed decision, reason and event chronology. It is a non-mutating observation.
- CP103D orphan ledger detection now covers settlement entries that touch CASH_PHYSICAL when their event is missing. BANK_CLEARING-only settlement legs remain intentionally outside the physical-cash chain.
- Latest exact-SHA baseline 52280413707 SUCCESS: targeted suite 57/57 PASS, npm build PASS, Production HTTP smoke PASS, TypeScript PASS, QA summary artifact generation/upload PASS. Consolidated regression was skipped on this non-`[batch-gate]` commit; request a full regression on the next batch-gate marker.
- Latest PostgreSQL matrix 52279862914 SUCCESS (3/3) at prior app-only checkpoint; CP103B-D changed cash-chain validation/tests, not DB migrations or PG adapter.
- Prior correction: full regression 52278581390 PASS at CP103A (baseline + regression + QA summary), PostgreSQL matrix 52278581475 PASS 3/3.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.
- Next: full consolidated regression at batch gate; then report/export integrity adversarial cases and PostgreSQL concurrency/recovery.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
