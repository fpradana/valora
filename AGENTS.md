# VALORA — shared development instructions
All agents (Codex, Antigravity, Claude, local models) must read this file and HANDOFF.md before editing. The source baseline is VALORA CP79 (2026-12-21), a development hold, not a production release.

## Context and safety
- Multi-tenant money changer; Next.js, Node >=22.9, PostgreSQL and legacy JSON sandbox. Preserve Classic, Purity and Aura as independent visual editions.
- Read docs/checkpoint-v20-79-evidence/scope.md and README.md for current scope and boundaries. Older handoff entries are historical.
- Never assume final accounting policy or broaden operational permissions. Preserve tenant/branch/role checks, maker-checker independence, MFA/replay checks, version/revision guards, auditable append-only evidence, and atomic cash/stock/ledger behavior. No live data, real credentials or payment processing in dev.
- CP79 journal is PENDING_POLICY; mixed/partial settlement, full operational parity and final posting are incomplete.
- No static demo/theme redesign unless explicitly requested. Avoid broad refactors and cosmetic changes unrelated to the task.
- Never commit runtime databases, .env.local, secrets, private backups, or generated build output.

## Workflow
- Start from current main; branch per task (e.g. feature/cp80-...). Do not overwrite another agent's branch or force-push main.
- Keep checkpoints small, scoped, reviewed; verify current code rather than relying on old claims. Add negative/permission/financial-integrity tests with changes.
- Install dependencies with npm ci when needed. Use cached dependencies in CI. Run impact-based targeted tests during iteration; run full regression at batch/release gates and before merging high-risk changes. Test PostgreSQL/browser/build on disposable environments as required. Never represent skipped/not-run tests as passes.
- Update HANDOFF.md (prepend a concise new checkpoint) with actual changes, tests, unresolved issues and next action. Include evidence path. Each agent should read the latest commit and handoff before resuming.
- Keep GitHub as source of truth; do not re-import stale ZIP snapshots after changes are made.

## Token-efficient execution
- Read the latest handoff section first, then only relevant files and evidence. Avoid dumping the full repository or historical logs into model context.
- Prefer deterministic scripts and CI for repetitive QA; inspect concise summaries and failing excerpts. Preserve raw logs as evidence, not prompt context.
- Reuse CP79 historical evidence only for unchanged source; distinguish it from fresh runtime evidence. Build/typecheck and PostgreSQL runtime are outstanding.
- Batch related checkpoints on a dedicated branch; no ZIP per checkpoint. Record concise deltas, test counts, blockers and next action. Do not weaken financial, security or isolation gates to save tokens.
- Manual QA is deferred; no production release authorization.
