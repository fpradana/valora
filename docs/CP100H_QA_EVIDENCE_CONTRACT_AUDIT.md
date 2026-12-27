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

## Follow-up: cancellation root cause and cost-control correction

The first actual Actions run (`52089420712`, tested SHA `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`) reached the summary job and successfully uploaded its artifact, but the baseline build was cancelled during `npm ci`. The job log shows the cancellation explicitly; the final artifact correctly reported `BLOCKED`, not PASS. Regression was intentionally `NOT_RUN`.

The likely operational cause is a later push to the same branch while the workflow's existing `cancel-in-progress: true` concurrency group was active. Several documentation checkpoint commits followed immediately after the workflow commit. This is consistent with the timing, but GitHub's log does not identify the exact cancelling event, so it remains a strong inference rather than a proven actor.

Correction committed in `696ee670f9756dbe8a3eaccce92776e6a8079f95`:
- Added `paths-ignore: ['**/*.md', 'docs/**']` to baseline push trigger.
- Documentation-only checkpoint updates no longer start/cancel the compute-heavy baseline.
- Workflow/config/source changes still trigger CI.
- Kept `cancel-in-progress: true` so genuinely superseded code pushes can cancel stale runs and save runner cost.

Important: GitHub Actions was not observed for the correction commit. The GitHub Contents API write did not produce an observable new push run in the current connector query; a genuine Git push or manual workflow dispatch is still required to validate it.

The artifact from run `52089420712` was downloaded and inspected:
- Artifact ID: `17967649501`
- SHA-256: `10e002e7e24027ab00a62194e560f3506d768598b686b8e2c9f94e3cee19fe23`
- Exact commit SHA matched `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`.
- Status `BLOCKED`; build cancelled, regression `NOT_RUN`; `release_accepted=false`.

## CP100I — PostgreSQL matrix QA envelope (implementation pending runtime validation)

- Updated `.github/workflows/valora-postgres-batch.yml` to give install and PostgreSQL runner steps stable IDs and emit one `.ci-evidence/QA_SUMMARY.json` per matrix job, even when a preceding step fails.
- Envelope records exact SHA, branch, run ID/attempt, matrix runner, install/runner outcomes, explicit PASS/FAIL/NOT_RUN/BLOCKED, and fixed `release_accepted: false`.
- Each matrix job uploads a uniquely named 14-day QA envelope artifact. Existing detailed PostgreSQL `SUMMARY.json` upload and sanitized summary step remain intact.
- Matrix runner list, PostgreSQL service, batch-gate trigger, and underlying test commands were not changed.
- Implementation commits: `deaade421ba905894a7823b6c4ed1b78c18d62eb` (initial), `a0f8ffd0fddf0dabb41a1fe865e0bd7fb696fe94` (newline serialization correction).
- No actual PostgreSQL workflow run observed yet. Validate with a genuine [batch-gate] push or manual mechanism only after reviewing the intended runtime cost; do not claim PASS based on static inspection.

## CP100H validation — successful fast baseline

Actual successful GitHub Actions run: [52089938978](https://github.com/fpradana/valora/actions/runs/52089938978), tested SHA `a0f8ffd0fddf0dabb41a1fe865e0bd7fb696fe94`.

- Build job: SUCCESS (npm ci, targeted regression, Next production build, production HTTP smoke, TypeScript).
- Full regression: SKIPPED intentionally (workflow input/commit marker not selected).
- QA summary job: SUCCESS; artifact `valora-qa-summary-52089938978-1` uploaded.
- Downloaded artifact ID `17967589221`; `QA_SUMMARY.json` exact commit SHA matched; envelope `status=PASS`, `full-regression=NOT_RUN`, `release_accepted=false`.
- ZIP SHA-256: `e1b404fa912e9cf599c1921aabc984e8757e53bc3dd5ead421340587e3b3f49f`; extracted JSON SHA-256: `328d11541027e8bb1410efa5b0a6687cac301d6434094ca08c8a58b6102cd874`.

## CP100I runtime validation trigger

This documentation-only commit includes `[batch-gate]` intentionally. The baseline workflow ignores Markdown/docs changes, while the PostgreSQL batch workflow listens for the marker on the engineering branch. Expected execution: exactly the three existing PostgreSQL matrix profiles, with no baseline build and no full application regression. Inspect all three matrix jobs and their new envelope artifacts before marking CP100I validated.
