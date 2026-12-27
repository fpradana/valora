# CP100G — GitHub-centered engineering workflow audit

Status: **AUDIT COMPLETE / IMPLEMENTATION NOT YET ENABLED**  
Branch: `work/cp100g-ci-architecture`  
Base: `work/cp100f-standalone-spike`  
Scope: workflow topology and cost-control design only. No application source, release policy, financial logic, database schema, or production configuration changes.

## Executive decision

Move repeatable computation to GitHub Actions, while keeping AI agents responsible for scoped implementation, failure analysis, and independent review. Do not run every expensive gate on every push. Use a tiered pipeline with explicit profiles and a single machine-readable summary artifact.

This checkpoint deliberately does **not** add or activate a new workflow. The next implementation should be a small, separately reviewable change after the command/runtime contracts below are verified.

## Current workflow inventory (verified on CP100F branch)

| Workflow | Trigger / behavior | Current limitation |
|---|---|---|
| `.github/workflows/valora-baseline.yml` | Push only to `work/cp80-cp84`, `work/cp85-cp89`, `work/cp90-cp94`, `work/cp95-cp99`; manual dispatch supports optional full regression. Build job runs npm ci, selected targeted tests, Next build, production HTTP smoke and TypeScript. Full regression runs for `[batch-gate]` pushes or explicit manual selection. | CP100F/CP100G branches are not included. Targeted test list is historical and does not automatically select tests from changed paths. |
| `.github/workflows/valora-postgres-batch.yml` | Push to `work/cp90-cp94` / `work/cp95-cp99`, only for commit messages containing `[batch-gate]`; three-job matrix runs older RBAC74, BANK84 and CP89/91 rehearsals against PostgreSQL 16. | CP100F/CP100G branches are not included. Does not run the consolidated 52-test `qa:pg` command or CP100F Windows standalone runtime. |
| `.github/workflows/valora-postgres.yml` | Push path-filter on `work/cp80-cp84` or manual dispatch; PostgreSQL 16 service and RBAC74. | Legacy branch and test scope. |
| `.github/workflows/valora-cp99-package.yml` | Manual dispatch or package-workflow source changes on `work/cp95-cp99`; source candidate packaging only. | Not a general runtime/installer pipeline; old branch only. |

The repository's package scripts include `test`, `qa:syntax`, `qa:pg`, `qa:pg:app`, `qa:release`, `qa:acceptance`, `beta:build`, and the existing browser runners. A script's presence is **not** proof it is safe or portable to execute on a Linux hosted runner; each runner contract must be inspected before wiring it into CI.

## Main inefficiencies and risks

1. **Branch-trigger gap:** CP100F is isolated and current workflows do not automatically validate it.
2. **Duplicate test orchestration:** local Windows runs and GitHub Actions can repeat the same 1,611 unit tests, build, TypeScript and browser checks without a shared result contract.
3. **Over-broad full gates:** full regression should be a deliberate batch/release gate, not an unconditional cost on every tiny documentation or workflow change.
4. **Legacy test selection:** baseline uses fixed historical test filenames. It needs explicit ownership and change-impact rules rather than silently growing forever.
5. **No common summary contract:** logs are useful to humans but expensive for agents to inspect. A compact JSON summary should carry commit SHA, workflow/run ID, profile, per-gate status/counts, artifact references, and explicit NOT_RUN/BLOCKED reasons.
6. **Hosted runner mismatch:** Linux PostgreSQL 16 CI is useful, but it does not replace Windows x64 standalone, filesystem junction, NTFS ACL, service, or installer verification.
7. **Security:** CI must use disposable synthetic data and ephemeral service credentials. Never upload `.env*`, database dumps, session secrets, MFA material, production data, or raw environment dumps as artifacts.

## Target architecture

### Profile A — fast push gate

Run on every engineering branch push / pull request, with concurrency cancellation:

- checkout and pinned Node major;
- `npm ci` with lockfile;
- `npm run qa:syntax`;
- `npx --no-install tsc --noEmit`;
- selected targeted tests based on changed paths / explicit test ownership;
- production build and HTTP smoke when application/runtime files change.

Docs-only changes should skip runtime-heavy jobs but still pass workflow lint / Markdown checks where configured.

### Profile B — full regression

Run only for `[batch-gate]`, release-candidate labels/manual dispatch, or explicit request:

- full `node --test tests/*.test.mjs`;
- browser suites on a pinned Playwright browser image;
- upload TAP/JSON summaries and sanitized screenshots/logs;
- do not repeat build/typecheck if the fast gate already produced immutable evidence for the exact same SHA and toolchain. If evidence reuse is not robust, rerun rather than trusting a different SHA.

### Profile C — PostgreSQL integration

Run when database, migration, repository, RBAC, or financial persistence code changes, and on explicit full-gate dispatch:

- ephemeral PostgreSQL service;
- migration replay, integration suite, permission snapshot and backup/restore checks;
- cleanup in `if: always()`;
- use a dedicated database/schema per run and fail closed if the target is not disposable;
- keep service version explicit (current CI uses PostgreSQL 16; local CP100D used PostgreSQL 19). Treat version differences as a compatibility matrix, not interchangeable evidence.

### Profile D — Windows standalone runtime

Run on `windows-latest` only for standalone packaging/runtime changes or release candidates:

- build opt-in standalone artifact;
- stage to a clean temporary directory outside checkout;
- verify no symlinks, environment files, or mutable data inside package;
- create external data/cache paths and test loopback startup/shutdown;
- validate package manifest before/after;
- keep ACL/DPAPI, service install, signing, upgrade/rollback, and clean-VM acceptance as separate gates until genuinely automated.

## Common QA summary contract (proposed)

One `QA_SUMMARY.json` per workflow run, generated even on failure:

```json
{
  "schema_version": 1,
  "project": "VALORA",
  "commit_sha": "<exact tested commit>",
  "branch": "<branch>",
  "profile": "fast | full | postgres | windows-standalone",
  "workflow_run_id": "<run id>",
  "toolchain": {
    "os": "<runner>",
    "node": "<version>",
    "postgres": "<version or null>",
    "browser": "<version or null>"
  },
  "gates": [
    {
      "name": "unit",
      "status": "PASS | FAIL | BLOCKED | NOT_RUN",
      "passed": 0,
      "failed": 0,
      "skipped": 0,
      "duration_ms": 0,
      "evidence": []
    }
  ],
  "release_accepted": false
}
```

Rules:
- `commit_sha` must be the exact checked-out SHA, never the branch's later HEAD.
- Missing or malformed summaries fail the reporting step.
- `NOT_RUN` and `BLOCKED` are first-class statuses, not silently treated as PASS.
- A workflow profile can report automated QA success but cannot set `release_accepted: true` by itself.
- No secrets, user data, raw environment values, or full DB dumps in the summary.

## Agent handoff contract (proposed)

1. Agent reads the latest branch SHA and project handoff.
2. Agent makes one bounded change set on a dedicated branch; no direct `main` merge.
3. Agent runs only the minimum targeted local checks needed to catch obvious defects.
4. Agent pushes with a documented profile trigger (e.g. `[batch-gate]` only when full regression is intended).
5. GitHub Actions becomes the authoritative evidence for the exact pushed SHA.
6. Agent/GPT reads `QA_SUMMARY.json` first, then downloads only the failed job logs/artifacts.
7. Fix only demonstrated failures; rerun failed jobs when safe, not every successful job.
8. Independent review for financial, security, tenant isolation, RBAC, migrations, and release-sensitive changes.
9. No release/production status changes without formal policy approval and UAT.

## Implementation sequence

- **CP100G (this checkpoint):** audit current workflows and define target topology. No active workflow change.
- **CP100H:** introduce the common summary schema/generator and one reusable workflow for the fast gate; add CP100F/CP100G branch support only after the workflow has a valid manual run.
- **CP100I:** add opt-in full regression and PostgreSQL profiles with explicit path/label/manual controls and artifact retention.
- **CP100J:** add Windows standalone runtime profile; do not conflate it with production installer/service acceptance.
- **Later:** evaluate reusable workflow extraction across TAVORA only after VALORA has stable, measured CI contracts.

## Acceptance criteria for CP100G

- [x] Current workflow triggers and job scopes inspected on CP100F branch.
- [x] Branch gaps and repeated/legacy work identified.
- [x] Cost-aware target profiles documented.
- [x] Exact-SHA and fail-closed QA summary contract documented.
- [x] Production, Commercial, CP92, and formal UAT status explicitly preserved.
- [ ] No CI implementation or runtime verification claimed in this audit checkpoint.

## Release posture

CP100F remains an isolated engineering proof only. CP92 remains policy-blocked. Formal UAT remains NOT_RUN. Production and Commercial remain HOLD. No main merge, installer, production credentials, or live database deployment is authorized by this checkpoint.
