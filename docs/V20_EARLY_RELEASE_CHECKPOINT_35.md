# VALORA V2.0 — CP35, proposed feature freeze

Iterations 102–104. Scope is frozen for the intended invited synthetic-data preview: no new business features, cosmetic redesign, live customer data, real funds or official reporting. Fix release blockers only. This checkpoint is not a release approval. Package/runtime version remains `0.99.139-ui.22`; use the source fingerprint and fresh archive to distinguish the candidate. The fingerprint is not itself cryptographic release attestation or a check that a pre-existing build was generated from this exact source.

## 102 — Local production preview

`npm run beta:local -- preview <sandbox-id> [port]` starts Next production (`next start`) rather than the existing development launcher (`start`). It requires locked dependencies, a nonempty production BUILD_ID and a matching sandbox version. It binds only to 127.0.0.1, checks port availability, retains exclusive launcher/writer guards and uses the isolated synthetic environment. It accepts readiness only when the local health endpoint returns the exact runtime version, JSON storage, simulation mode, strict binding and expected session TTL/idle timeout. No redirect is followed. Child exit, operator stop or invalid/unavailable health prevents a ready message; cleanup waits for child shutdown. Existing public hosting gate is unchanged. The port probe is not an exclusive reservation across the gap before child spawn. Always build from the fresh extracted candidate; BUILD_ID and the runtime version alone do not prove exact source provenance. Production launcher not exercised end-to-end here.

## 103 — Candidate acceptance worklist

Generated `V20_CP35_ACCEPTANCE_WORKLIST.json` from the existing trace, including 188 manual steps/750 instructions, 218 UAT cases and 10 hosting checks; all NOT_RUN, no reviewer or evidence pre-filled. The 33 policy-blocked manual entries retain the existing APPROVED_SIM_LIMIT requirement. P0 planning queue: 73 manual and 133 UAT entries, not a replacement for the full required gate. `node scripts/v20-acceptance-plan.mjs <new-output.json>` produces a new worklist without overwriting an existing file. Includes deterministic SHA-256 fingerprint over 834 source/config/test files; excludes private sandbox, environment, generated build and evidence. Do not copy worklist statuses into private release review automatically. Historical evidence and source references do not prove current acceptance.

## 104 — Tester provisioning and release blockers

Actual disposable synthetic provisioning succeeded: 18 seeded transactions, eight independent initial passwords across Teller, Manager, Owner, Compliance and Admin, backup verified with 18 transactions; temporary sandbox removed. No credentials included in logs or the archive. Unit and related suites: 25/25 targeted, 203/203 related (overlap, not additive), six new tests, syntax 701/701. Unit inventory target 1272, not a completed full suite on CP35. JSON HTTP security rehearsal timed out twice after ten reported passes, no final summary; not a gate pass. Offline dependency install failed ENOTCACHED (xtend); production build, Next HTTP readiness, browser, PG, complete security, visual acceptance and formal UAT not run/verified on this candidate. No gate relaxation. CP34's 1266 passing sharded tests are historical.

## Next checkpoint / operator sequence (Windows, authorized isolated machine)

Use a fresh extraction, Node >=22.9, no `.env*` except `.env.example`, no old `.next`, no real database. Check installed Node and exact candidate archive; do not reuse stale builds. From the fresh project:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run beta:local -- create tester-001
npm.cmd run beta:local -- preview tester-001 3000
```

Only proceed when build and readiness succeed. Open http://127.0.0.1:3000 in a local browser on the host. Distribute individual role credentials privately (never the private accounts JSON). Local preview remains synthetic-only and is not authorization for public links. Use separate browser profiles, Ctrl+C to stop, backup with `npm.cmd run beta:local -- backup tester-001`; reset by creating a fresh sandbox ID, not deleting the old one. See `BETA_ALPHA3_LOCAL_TESTER_RUNBOOK.md` for isolation/credential policy and `BETA_ALPHA1_TESTER_GUIDE.md` for role walkthrough and feedback. Record defects in the worklist with current evidence. Feedback is local to the sandbox. No real documents, personal data or secrets.

Run `RUN_PG_ALL_QA.cmd` and `RUN_SECURITY_PG_QA.cmd` on the same fresh candidate, preserve exact same-run evidence and perform browser QA standard/rich (261/7), PostgreSQL (48), scale, backup/restore, security and current visual/UAT. For hosted closed beta follow `BETA_RC139_DISTRIBUTION.md` and `V20_EARLY_RELEASE_CHECKLIST.md`; use current 1272-unit inventory, not the historical 1047 target in the old distribution document. All 188 manual, 218 UAT, 10 hosting and applicable automated/security checks remain mandatory. Operator approval and trusted hosting are still required; do not bypass the release gate. Any failure extends feature-freeze stabilization; no public release now.
