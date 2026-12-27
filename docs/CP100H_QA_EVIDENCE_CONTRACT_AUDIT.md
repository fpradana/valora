# CP100H — QA evidence contract and CI summary implementation

Status: **IMPLEMENTED / GITHUB ACTIONS VALIDATION PENDING**  
Branch: `work/cp100g-ci-architecture`  
Implementation commit: `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`

## Existing contracts reused

- `scripts/qa-preflight9969.mjs` + `scripts/preflight-evidence.mjs` already provide atomic synthetic preflight `SUMMARY.json`.
- PostgreSQL runners write separate disposable-only summaries.
- `scripts/release-gate99.mjs` verifies exact candidate fingerprints, run IDs, required stages and test counts. It must not be weakened or replaced.

## Implemented

Updated `.github/workflows/valora-baseline.yml` with a lightweight `qa-summary` job.

The job:
- waits for `build` and `regression` using `needs` and `if: always()`;
- records exact `github.sha`, branch, event, workflow run ID/attempt, profile and declared runner/toolchain;
- maps GitHub job conclusions explicitly: success → PASS, failure → FAIL, skipped → NOT_RUN, cancelled/unknown → BLOCKED;
- writes `QA_SUMMARY.json` and uploads it as `valora-qa-summary-<run>-<attempt>` for 14 days;
- hard-codes `release_accepted: false` and states that the envelope does not replace profile-specific QA evidence, PostgreSQL, Windows validation, UAT or release authorization.

The summary is a workflow-level index only. It deliberately does not claim test counts or fabricate evidence not exposed by the workflow jobs.

## Cost-control behavior preserved

- The normal push path still runs the existing baseline build/typecheck/smoke and selected targeted tests.
- Full regression still runs only for `[batch-gate]` pushes or explicit manual dispatch with `full_regression: true`.
- A skipped regression is recorded as `NOT_RUN`, not PASS.
- No full suite, browser suite or PostgreSQL job was added to ordinary pushes.

## Validation status

- [x] Workflow file updated through GitHub Contents API on the isolated engineering branch.
- [x] Read back workflow file and confirmed `qa-summary` job exists.
- [ ] Observe actual GitHub Actions run for implementation SHA `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`.
- [ ] Confirm summary job completes and artifact is present with exact SHA and expected PASS/NOT_RUN statuses.
- [ ] Inspect artifact JSON from the actual run.

The initial Actions lookup returned baseline run `52089420712` queued and PostgreSQL run `52089420757` skipped. Queued is not success; artifact validation remains pending.

## Next

1. Poll the exact implementation SHA's baseline workflow.
2. If it fails, inspect only the failed job/step logs and fix the smallest demonstrated issue.
3. If it succeeds, download and inspect `QA_SUMMARY.json`.
4. Then add equivalent compact reporting to the PostgreSQL workflow only if its distinct matrix/artifact semantics are handled correctly; do not duplicate or mislabel its per-run database evidence.

## Release posture

No application source, financial logic, database schema, or production configuration changed. CP92 remains policy-blocked; formal UAT remains NOT_RUN; Production and Commercial remain HOLD. No main merge or release authorization.
