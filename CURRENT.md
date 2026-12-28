# VALORA — CP102C — shift identity and scope integrity (fresh CI pending)

- Branch `work/cp101-release-readiness`; latest source/test candidate `eedccfe543dccb29b70e09292d840227a5abdc56`.
- CP102B/CP102C: cash chain validates close actor (operator or in-scope Manager) and opening actor's canonical account scope. Negative tests cover unrelated Teller, out-of-scope Manager, and operator account moved to another tenant; positive test preserves in-scope Manager close.
- CI investigation: baseline 52273961098 at da995dfba679663b6f24e2a4d76b7b2f0248d28a failed 4/42 tests. Root cause: unit fixture used raw `domain.seed()` without `initAuth()`, so canonical `s.accounts` did not exist; production API initializes auth/accounts. This caused both expected actor-scope checks and a historical shift test to report MISMATCH. Corrected test fixture to initialize canonical demo accounts via `initAuth(baseSeed())`; no production guard weakened.
- CP101D orphan transfer test now passes at that failed run (42 total, 38 pass, 4 fixture failures); earlier CP101D issue resolved.
- PostgreSQL batch 52274014944 SUCCESS at docs candidate 5f8c2a3dd3abecebde4d82e778e9fe7322b95cde; not latest source. Fresh baseline + PG runs will trigger after this status marker.
- Cash ledger CP101B/E retains exact simulation clearing account/policy, orphan funding ledger and duplicate ledger checks.
- Production/Commercial HOLD; no main merge/deploy, real data/funds, policy invention or demo.
- Next: exact-SHA baseline and PG verification; then continue stock adjustment maker/checker, shift lifecycle and transaction/report integrity.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
