# VALORA — CP102D — stock adjustment authorization and evidence (CI pending)

- Branch `work/cp101-release-readiness`; latest source/test candidate `2f5daefcffeb83acb86b413362c87f378cd82c0b`.
- CP102B/C: cash chain validates opening operator canonical account scope and close actor (operator or in-scope Manager). Cash test fixture corrected to call `initAuth(baseSeed())`; previous four failures were fixture setup, not weakened production checks.
- CP102D: inventory chain now validates canonical actor account and scope for snapshot-backed `STOCK_ADJUSTED` events; only Manager/Admin can author these adjustments. It also requires persisted nonempty reason and evidence. Tests cover Teller actor forgery, out-of-scope Manager, and missing evidence.
- CP101D: missing transfer aggregate for dispatch/receipt already fails closed with `STOCK_HISTORY_INVALID`; corrected regression passed at earlier baseline.
- CI: baseline 52275736730 on candidate eedccfe543dccb29b70e09292d840227a5abdc56 is still running (before CP102D); PG 52275763349 on docs candidate 7fedc8b4a47e6b0e3c0f7d28566fd6f33a417641 is running (before CP102D). Latest exact-SHA baseline + PG will be triggered by this checkpoint marker.
- Cash ledger CP101B/E retains exact simulation clearing accounts/policy, orphan funding ledger and duplicate ledger checks.
- Production/Commercial HOLD; no main merge/deploy, real data/funds, policy invention or demo.
- Next: exact-SHA CI, then stock transfer actor scope, count review maker/checker and adjustment lifecycle.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
