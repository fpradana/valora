# VALORA — CP102C — shift identity and scope integrity (CI pending)

- Branch `work/cp101-release-readiness`; latest code candidate `da995dfba679663b6f24e2a4d76b7b2f0248d28a`.
- CP101B cash ledger: exact simulation clearing-account pair/policy; orphan funding ledger and duplicate ledger detection. Earlier cash-chain suite 12/12 passed on candidate 34351b05146a56fbdd576557e82325bad48c9989.
- CP101D: orphan transfer aggregate deletion is already rejected by `scopedMovementDirectory` with `STOCK_HISTORY_INVALID`; regression asserts fail-closed behavior, no unreachable projection.
- CP102B: shift close event actor must be operator or an in-scope Manager. Negative tests cover unrelated Teller, out-of-scope Manager; positive test preserves scoped Manager close.
- CP102C: shift opening event now also requires canonical operator account to remain in the shift's tenant/branch/location scope. Negative test moves operator account to another tenant and expects `SHIFT_MISMATCH`.
- Baseline run 52273833195 at earlier candidate 379ac133b581ac6f8caca5f96982d724e32b7642 was pending; it predates CP102C. PG run 52273862723 is queued at docs-only candidate 2545e74d8302eb44c537496f3e17d71e497129a2. Latest exact-SHA baseline/PG pending after marker commit.
- Production/Commercial HOLD; no main merge/deploy, real data/funds, policy invention or demo work.
- Next: verify exact-SHA CI; then continue stock adjustment actor/scope and shift lifecycle controls.
- Release gates remain open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
