# VALORA — shared development instructions
All agents (Codex, Antigravity, Claude, local models) must read this file and CURRENT.md before editing. Read only relevant HANDOFF.md sections. The source baseline for this batch is VALORA CP89, a development hold, not a production release.

## Context and safety
- Multi-tenant money changer; Next.js, Node >=22.9, PostgreSQL and legacy JSON sandbox. Preserve Classic, Purity and Aura as independent visual editions.
- Use CURRENT.md and the task-specific file list; consult historical scope only when needed. Older handoff entries are historical.
- Never assume final accounting policy or broaden operational permissions. Preserve tenant/branch/role checks, maker-checker independence, MFA/replay checks, version/revision guards, auditable append-only evidence, and atomic cash/stock/ledger behavior. No live data, real credentials or payment processing in dev.
- Journal is PENDING_POLICY; mixed/partial settlement, full operational parity and final posting are incomplete.
- No static demo/theme redesign unless explicitly requested. Avoid broad refactors and cosmetic changes unrelated to the task.
- Never commit runtime databases, .env.local, secrets, private backups, or generated build output.

## Workflow
- Start from the explicitly assigned checkpoint branch and verified base commit. Do not overwrite another agent's branch or force-push main.
- Keep checkpoints small, scoped, reviewed; verify current code rather than relying on old claims. Add negative/permission/financial-integrity tests with changes.
- Install dependencies with npm ci when needed. Use cached dependencies in CI. Run impact-based targeted tests during iteration; run full regression at batch/release gates and before merging high-risk changes. Test PostgreSQL/browser/build on disposable environments as required. Never represent skipped/not-run tests as passes.
- Update HANDOFF.md (prepend a concise new checkpoint) with actual changes, tests, unresolved issues and next action. Include evidence path. Each agent should read the latest commit and handoff before resuming.
- Keep GitHub as source of truth; do not re-import stale ZIP snapshots after changes are made.

## Token-efficient execution
- Read the latest handoff section first, then only relevant files and evidence. Avoid dumping the full repository or historical logs into model context.
- Prefer deterministic scripts and CI for repetitive QA; inspect concise summaries and failing excerpts. Preserve raw logs as evidence, not prompt context.
- Reuse historical evidence only for unchanged scope; distinguish it from fresh runtime evidence.
- Batch related checkpoints on a dedicated branch; no ZIP per checkpoint. Record concise deltas, test counts, blockers and next action. Do not weaken financial, security or isolation gates to save tokens.
- Manual QA is deferred; no production release authorization.

## V2 delegation contract
- Preparation agent supplies explicit scope, relevant files, invariants and acceptance tests. Coding agent verifies assumptions locally and expands scope only when necessary for correctness.
- Run targeted tests during implementation. Push candidate source, then use CI for consolidated regression, build, typecheck, smoke and disposable PostgreSQL gates. Do not duplicate passing CI locally unless debugging or CI is unavailable. Never skip a required gate.
- Do not wait or poll CI repeatedly inside premium sessions; report run link and pending status. Coordination agent verifies results and requests narrowly scoped fixes.
- Keep CURRENT.md concise (target 80 lines maximum), with branch, tested SHA, evidence, blockers and next task. Preserve HANDOFF.md as historical record; do not read all history by default.
- No broad source dumps, repeated audits, verbose successful logs or speculative refactors. Stop on ambiguous financial policy; document unresolved invariants.
