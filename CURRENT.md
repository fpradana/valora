# VALORA — CP103A — cross-domain cash/stock proof actor integrity (full regression fixture correction pending)

- Branch `work/cp101-release-readiness`; latest candidate `9ac304cc892b9be276e21a31a2eb17fb0ef1c5d6`.
- CP102F exact-SHA baseline 52277511721 SUCCESS at `350c9e532185f981b4594e0bf68d32759a2a5312`: targeted tests, npm build, production HTTP smoke, TypeScript PASS. PostgreSQL matrix 52277551430 PASS all three profiles.
- CP102E exact baseline 52277230475 SUCCESS: 48/48 targeted tests, build, HTTP smoke, TypeScript PASS; PostgreSQL 52277001778 SUCCESS.
- CP103A: cross-domain operational reconciliation proof requires active canonical SuperAdmin maker and active canonical in-scope Manager reviewer. Tests cover reviewer forged ID, inactive, wrong role, foreign tenant, wrong branch, inactive maker and maker scope drift.
- Full regression run 52278142818: 1,624/1,629 PASS; five failures all in `beta-lku-opening108.test.mjs`. Root cause is legacy unit fixture using bare `seed()` without canonical auth accounts, while CP102D stock-chain correctly requires canonical account for stock adjustments. Updated this fixture to `initAuth(baseSeed())`, matching production state. No production guard weakened.
- New exact-SHA baseline + full regression + PostgreSQL matrix triggered at latest candidate; pending.
- Existing proof binds transaction state, shift, cash settlement, simulation clearing ledger, physical handover and stock movement; no accounting policy or real bank claims.
- Production/Commercial HOLD; no main merge/deploy, real data/funds, policy invention or demo.
- Next: verify full regression and PG; then harden cash-chain settlement actor binding and continue release-critical reporting/persistence.
- Release gates open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.
