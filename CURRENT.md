# VALORA — CP103 — cross-domain cash/stock transaction reconciliation (planning)

- Branch `work/cp101-release-readiness`; CP102F candidate `350c9e532185f981b4594e0bf68d32759a2a5312`.
- CP102F exact-SHA baseline 52277511721 SUCCESS: targeted suite passed, npm build PASS, production HTTP smoke PASS, TypeScript PASS. [Baseline](https://github.com/fpradana/valora/actions/runs/52277511721).
- CP102F PostgreSQL batch gate 52277551430 SUCCESS (three jobs: cp89/cp91, RBAC74, BANK84), on docs marker `5137eba013d18c7d07703c4f101879854cc9eee8` containing CP102F source.
- CP102E baseline 52277230475 SUCCESS: 48/48 targeted tests, build, HTTP smoke, TypeScript PASS. PostgreSQL gate 52277001778 SUCCESS.
- CP102F validates canonical dispatch maker (Manager/Admin), receiver (Manager/Admin/SuperAdmin), tenant/branch/location scope and distinct maker/receiver; negative tests forge actor tenant, branch and role.
- CP102E validates stock count recorder, snapshot fingerprint, row metadata/variance, independent review, duplicate/self-review rejection.
- CP102D validates stock adjustment Manager/Admin actor, scope, reason/evidence.
- CP102B/C validates shift open/close actor identity and scope.
- Next CP103: inspect and harden cross-domain invariants linking transaction lifecycle, stock movement/reservation/physical handover, cash ledger and settlement. Avoid duplicate existing controls; tests must prove conservation and nonmutation.
- Production/Commercial HOLD; no main merge/deploy, real data/funds, policy invention or demo.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
