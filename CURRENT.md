# VALORA — CP101B — cash ledger semantic integrity (CI pending)

- Branch `work/cp101-release-readiness`; tested candidate `d9d126b8f77a029041bef4c1271e0e5ec83bef68`; CP101A audit: `docs/CP101A_RELEASE_BLOCKER_AUDIT.md`.
- Fixed `src/cash-chain9965.mjs`: cash-chain validator now checks exact simulation clearing-account pair and `SIMULATION_CLEARING_ONLY` policy for cash deposits/withdrawals and CASH settlement legs. Expected pair comes from existing `finance.mjs` writers; no accounting policy or mutation formula changed.
- Added CP101B regression in `tests/cash-chain9965.test.mjs` for tampered deposit clearing, BNS/BNB settlement counterpart accounts, and unexpected ledger policy.
- Baseline workflow now runs cash-chain suite as targeted gate and includes this branch; PostgreSQL batch workflow includes this branch for existing three disposable matrix profiles. Actions runs 52272634202 (baseline), 52272634285 (PostgreSQL), exact candidate SHA, were queued at handoff; results PENDING.
- No main merge/deploy, no real data/funds, no production config or credentials. Demo parked. CP92/accounting policy, deployed preview, full PG19 matrix, installer and formal acceptance remain blockers.
- Next: inspect exact-SHA CI and fix any failure. Then audit/extend cash-chain corruption cases and shift/settlement cross-record invariants in another bounded iteration.
