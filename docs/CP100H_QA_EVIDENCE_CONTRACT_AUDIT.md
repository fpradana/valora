# CP100H — QA evidence contract audit (design only)

Status: **SOURCE AUDIT COMPLETE / NO WORKFLOW OR APPLICATION CHANGES**  
Branch: `work/cp100g-ci-architecture`  
Base context: CP100G CI architecture audit and branch activation.

## Key discovery: a summary contract already exists

Do not invent a competing generic summary schema before checking the repository's existing preflight evidence implementation.

Verified files on this branch:

- `scripts/qa-preflight9969.mjs`
- `scripts/preflight-evidence.mjs`
- `scripts/release-gate99.mjs`
- `scripts/qa-pg-windows.mjs`
- `scripts/qa-pg-app.mjs`
- `package.json`

### Existing preflight contract

`scripts/preflight-evidence.mjs` defines a small, explicit contract:

- `version`
- `mode: SYNTHETIC_PREFLIGHT_ONLY`
- `status: PREFLIGHT_INCOMPLETE | PREFLIGHT_PASS | PREFLIGHT_FAIL`
- named stages: `unit`, `performance`, `seed-standard`, `standard-integrity`, `seed-rich`, `rich-integrity`, `cleanup`
- explicit `production_build`, `browser`, `postgresql`, `formal_uat`, and `release_accepted` statuses

The runner writes `SUMMARY.json` atomically after each stage, starts from a fresh output directory, uses an allowlisted environment (not inherited DB/session/NODE_OPTIONS), uses temporary synthetic data, and verifies the 1,611-test count against `release-gate99.mjs`. It removes the temporary directory and reports cleanup status. This is valuable existing engineering and should be reused, not rewritten.

Important limitation: preflight runs the full unit suite and benchmark plus standard/rich seed integrity. It does not run production build, TypeScript, browser, PostgreSQL, installer, or formal UAT. It must never be presented as a complete release gate.

## Existing evidence formats

### PostgreSQL QA

Both `scripts/qa-pg-windows.mjs` and `scripts/qa-pg-app.mjs` create timestamped output folders and write `SUMMARY.json` in a `finally` block. Their summaries carry:

- version
- candidate source fingerprint
- run ID
- mode (`DISPOSABLE_LOCAL_ONLY`)
- per-stage results with PASS/FAIL/BLOCKED and optional detail/database identity

The PostgreSQL runners sanitize connection strings in logs, require explicit disposable-database confirmation, and attempt cleanup. Their artifacts are separate by design.

### Release evidence verifier

`scripts/release-gate99.mjs` verifies multiple independent evidence folders against the exact candidate fingerprint and run ID. It checks fixed counts (unit 1611, browser 261, rich 7, PostgreSQL 52), named required stages, disposable DB lifecycle, permission snapshot parity, and build/runtime version identity.

It returns `AUTOMATED_QA_PASS` only for its exact evidence contract, while explicitly setting `formal_uat: NOT_RUN` and `release_accepted: false`. It is not a CI summary generator and cannot be used with partial evidence.

## CP100H recommendation

Use two layers; do not merge their meanings:

1. **Per-run profile summary** — the existing profile-specific `SUMMARY.json` format remains authoritative for preflight, PostgreSQL and release evidence. Add no universal fields that would silently weaken current validators.
2. **GitHub workflow envelope** — a small CI-generated `QA_SUMMARY.json` reports only the exact commit SHA, workflow/run metadata, profile, runner/toolchain and GitHub job/step conclusions, plus artifact names/URLs. It references the profile summary instead of copying or reinterpreting its assertions.

The workflow envelope must distinguish:
- `PASS`: the relevant GitHub job actually succeeded;
- `FAIL`: a required step/job failed;
- `BLOCKED`: a prerequisite prevented execution;
- `NOT_RUN`: intentionally not selected.

It must never set `release_accepted: true`. The envelope is a navigation/index layer, not a second release verifier.

## Fast gate vs preflight: avoid duplicate compute

The existing baseline workflow already runs targeted tests, Next build, HTTP smoke and TypeScript. The preflight runner executes all 1,611 unit tests, benchmark, and seed integrity. Running both on every push duplicates unit work.

Recommended profiles:

- **Fast baseline:** keep existing targeted tests + build + smoke + TypeScript. Add a compact workflow envelope only.
- **Synthetic preflight:** opt-in/manual or batch-gate profile. Run `npm run qa:preflight` once, publish its `SUMMARY.json` and stage logs.
- **Full regression:** run the existing consolidated regression only on explicit `[batch-gate]` / manual selection.
- **PostgreSQL:** retain dedicated disposable DB workflows and their existing summaries.
- **Windows standalone:** separate Windows runner; never infer it from Linux build success.

## Exact-SHA and artifact rules

- Every envelope and profile summary must record the exact `github.sha` being tested, not the mutable branch HEAD.
- A run may reuse evidence only when exact SHA, toolchain, workflow profile and relevant artifact hashes match.
- Upload summary/log artifacts with `if: always()`, but do not make absent success-only artifacts appear as PASS.
- Never upload `.env*`, raw environment dumps, production data, DB credentials, session/MFA secrets or database dumps.
- Summary artifacts are diagnostic evidence; no summary can authorize production, Commercial release, CP92 policy, or UAT.

## Acceptance criteria for implementation

- [x] Existing preflight schema and runner inspected.
- [x] PostgreSQL summary writers and release verifier inspected.
- [x] Duplicate full-suite execution identified.
- [x] Distinction between workflow status and release evidence documented.
- [ ] Implement the CI envelope in a separate PR/commit.
- [ ] Validate it with a genuine Git push and observed Actions run.
- [ ] Independently verify uploaded envelope and referenced artifacts for the exact SHA.

## Release posture

No application or workflow changes in this design checkpoint. CP92 remains policy-blocked; formal UAT remains NOT_RUN; Production and Commercial remain HOLD. No main merge or release authorization.
