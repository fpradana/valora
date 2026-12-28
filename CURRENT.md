# VALORA — CP101F — fail-closed verification (CI pending)

- Branch `work/cp101-release-readiness`; source candidate `f7a776f80d5a97d95fbef2842122b0b6d1434425`.
- CP101B cash ledger: exact simulation clearing-account pair and `SIMULATION_CLEARING_ONLY` policy checked for funding and cash settlement; negative tests cover altered clearing, BNS/BNB counterpart and altered policy.
- CP101E cash history: orphan funding ledger rows are surfaced as `ORPHAN_LEDGER_ENTRY` when both event and movement are absent; duplicate ledger rows fail as `LEDGER_MISMATCH`. Response validator only accepts known issue codes.
- CP101D investigation: first attempt to project orphan transfer events as position issues failed targeted test because `scopedMovementDirectory` already rejects the orphan record with `STOCK_HISTORY_INVALID`. Removed unreachable projection code and restored strict client schema. Regression now explicitly verifies both orphan dispatch and orphan receipt fail closed with `STOCK_HISTORY_INVALID`.
- Previous candidate `34351b05146a56fbdd576557e82325bad48c9989` baseline targeted suite: 37/38 PASS, one CP101D test failed because it expected a projection where existing directory correctly throws. All 12 cash-chain tests passed; all pre-existing stock-chain tests passed. This failure was not hidden.
- Latest exact-SHA baseline and PostgreSQL batch require fresh run after CP101F marker commit. Earlier PG candidate run 52272634285 SUCCESS, not current source.
- Production/Commercial HOLD. No main merge/deploy, real data/funds, policy invention or demo work.
- Next: verify fresh baseline, consolidated regression and PG matrix; then continue operational shift lifecycle and stock controls only after test gate is green.
