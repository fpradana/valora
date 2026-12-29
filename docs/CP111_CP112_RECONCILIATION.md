# CP111/CP112 — Manual QA & UAT Reconciliation

Verified from source at HEAD `a1b8a5a` (`scripts/fixtures/acceptance97.json`,
schema 1, audit 0.97.0 / source 0.96.0; `scripts/beta-release.mjs`;
`RELEASE_ACCEPTANCE_V1.0.md`). Counts below were recomputed from the fixture,
not copied from prose. `docs/UAT_EXECUTION_DEV_0.99.csv` does not exist; the
fixture is the authoritative inventory.

## 1. Exact counts and statuses

### CP111 manual (188 steps / 750 instructions, 31 modules)

- `formal_uat`: **NOT_RUN 188/188** — no step has human manual acceptance.
- Parity inventory (`status`, not acceptance): PARTIAL 114, AVAILABLE_SIM 18,
  DIFFERENT_CONTROL 23, POLICY_BLOCKED 33.
- Priority: P0 73, P1 81, P2 1, POLICY_DECISION 33 (the POLICY_BLOCKED set).
- Each step carries 3–4 instructions (750 total) and a `source_trace`;
  POLICY_BLOCKED rows carry no supporting-test evidence by design
  (`scripts/acceptance97.mjs` enforces this).

### CP112 UAT (218 scenarios)

- `status`: **NOT_RUN 218/218**. Priority: P0 133, P1 85.
- Rows may link historical supporting automated tests (`support`); linkage is
  traceability, not execution. Formal UAT pass count: 0.

### CP112 hosting checks (10, `HOST_CHECKS` in `scripts/beta-release.mjs`)

`trusted-tls-dns-firewall`, `production-browser-navigation-assets`,
`invitation-session-cookie-binding`, `role-isolation-mfa-logout`,
`bns-bnb-review-invoice-download`, `lku-feedback-exports`,
`backup-restore-reset-isolation`, `dependency-and-host-security-review`,
`synthetic-only-and-invite-revocation`, `operator-release-approval`.
All **NOT_RUN** — no deployed target exists (CP110 blocked, see
`docs/CP110_HOSTING_RUNBOOK.md` §8).

## 2. Disposition rules (normative)

From `RELEASE_ACCEPTANCE_V1.0.md` and `verifyReview` in
`scripts/beta-release.mjs` (enforced in code):

- Manual step closes only as `PASS`, or `APPROVED_ALTERNATIVE` (documented,
  human-accepted scoped alternative/limitation).
- The 33 POLICY_BLOCKED steps close for **synthetic** acceptance only as
  `APPROVED_SIM_LIMIT` with explicit owner authorization. Simulation approval
  does **not** authorize production and does not close the production gate
  (see `scripts/release-manifest.mjs` `CLOSED_STATUSES`).
- UAT scenarios and hosting checks close only as `PASS` on the actual target;
  exceptions need documented authorized disposition and never waive
  safety-critical failures.
- Every closed row requires reviewer, evidence reference, and note
  (`ref()` validation in `verifyReview`); blank/undocumented rows block.
- No automatic promotion: automated PASS, inventory status, or historical
  evidence never flips a row to PASS.

## 3. What agent rehearsal can and cannot prove

Can prove (supporting evidence, recorded as such):

- Automated regression, PG concurrency/integrity, security scenarios, browser
  flows on disposable/synthetic environments; exact counts and CI links.
- That a manual/UAT step's underlying function exists and behaves in rehearsal,
  including negative/permission cases; defect discovery and fixes.
- Hosting runbook correctness up to the point a real target exists.

Cannot prove (must stay NOT_RUN/BLOCKED without humans/target):

- Human manual acceptance (usability, wording, workflow fit) — CP111.
- Formal UAT sign-off by accountable business users — CP112.
- Anything requiring the deployed target: TLS/DNS/firewall, real cookies,
  backup/restore on hosted infrastructure — 10 hosting checks.
- Policy decisions: the 33 POLICY_BLOCKED items need authorized business/
  regulatory policy or explicit `APPROVED_SIM_LIMIT`; agents must not invent
  thresholds, schemas, or approvals.
- Windows lifecycle on target hardware (CP109) and production readiness.

## 4. Owner decisions required

1. `APPROVED_SIM_LIMIT` (synthetic-only) or real policy for each of the 33
   POLICY_BLOCKED manual steps — or keep them open (release stays NO-GO).
2. Named human reviewers/UAT executors + schedule for 188 manual steps and
   218 UAT scenarios; evidence location (private, not this public repo, if it
   contains anything sensitive).
3. Hosting target inputs (CP110 runbook §8) to unblock the 10 hosting checks.
4. Any `APPROVED_ALTERNATIVE` dispositions, each with rationale and approver.
5. Final CP114 GO/NO-GO and, only if GO, explicit authorization for main
   merge, release tag, and production deployment.

Until 1–4 produce actual evidence, CP111/CP112 remain open and the release
decision is **NO-GO** (`docs/RELEASE_CANDIDATE_MANIFEST.md`).
