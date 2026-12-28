# CP101A — main-product release blocker audit

**Branch:** `work/cp101-release-readiness`  
**Audit base:** `94eaedbd4809432f16129513e20f8710dc8a905b`  
**Purpose:** establish an evidence-backed path to a production/commercial release. This is a triage checkpoint, not a release attestation.

## Executive decision

**Production: HOLD. Commercial: HOLD. Demo work: parked.** No main merge, deployment, production credential, real customer data, real funds, or official regulatory submission is authorized by this audit.

The source branch is an engineering candidate. Passing automated checks does not satisfy operational acceptance, accounting-policy approval, deployed-host verification, or Windows distribution requirements.

## Evidence verified on 2026-12-28

| Area | Current evidence | Release interpretation |
|---|---|---|
| Latest engineering branch | `work/cp100g-ci-architecture`, HEAD `94eaedbd4809432f16129513e20f8710dc8a905b` | Candidate only |
| Baseline GitHub Actions | Run [52257682476](https://github.com/fpradana/valora/actions/runs/52257682476), exact HEAD SHA, SUCCESS | Fast baseline gate passed; inspect artifact before using as release evidence |
| PostgreSQL batch Actions | Run [52257682440](https://github.com/fpradana/valora/actions/runs/52257682440), exact HEAD SHA, SUCCESS; all three matrix jobs succeeded: RBAC74, BANK84, CP89–91 | Legacy PostgreSQL profiles passed; this is not the full PostgreSQL 52-test / CP100 runtime matrix |
| QA artifacts | Baseline summary, three PostgreSQL envelopes and three detailed PostgreSQL summaries uploaded | Upload existence verified; artifact contents not independently downloaded/validated in this audit |
| CP100J-B local evidence | 1,611/1,611 unit regression, 859/859 syntax, TypeScript, production build; disposable PostgreSQL 19 migration/health/shutdown | Historical checkpoint evidence; actual Vercel preview/deployed DB connection remains NOT_RUN |
| Preview boundary | Exact HTTPS origin allowlist and explicit PostgreSQL storage fail closed in source | Deployed Vercel preview verification NOT_RUN; no production access |
| Windows standalone | CP100F loopback synthetic engineering proof: build, browser suites, package integrity and start/stop passed | No installer; no clean-VM, signing, service/ACL/DPAPI, upgrade/rollback/uninstall acceptance |
| Manual SINTA acceptance | 188 steps; current recorded result 0/188 actual acceptance; 103 partial-step reviews | NOT ACCEPTED |
| Formal UAT | 218 scenarios | NOT RUN |
| Hosting acceptance | 10 explicit checks in `scripts/beta-release.mjs` | NOT RUN |
| Financial policy | CP90 contract explicitly says proposed rehearsal only, not approved accounting policy; final posting, HPP/COA, partial/mixed settlement and correction execution remain policy-gated | BLOCKED pending authorized policy decisions |

## Release blockers and ownership

### A. Accounting and operational policy — external decision required

Do not implement guessed rules. The proposed CP90 contract expressly prohibits final posting, HPP/COA, partial/mixed settlement and correction execution until policy approval. Resolve these through a signed, versioned decision record from the product/business/accounting policy owner:

- authoritative journal/ledger posting and reversal rules;
- HPP/COA mapping and valuation treatment;
- partial and mixed settlement semantics;
- correction, void, refund and reconciliation authority;
- approval thresholds and independent checker requirements;
- official reporting/regulatory and PII boundaries.

Until then, only explicitly labelled synthetic rehearsal and non-posting review states are permitted. The engineering team must keep those paths safe and auditable without implying final accounting.

### B. Product engineering — continue independently

- Verify complete operational workflow coverage against the source requirements, not only file anchors or historical test claims.
- Preserve tenant/branch/location isolation, server-derived identity, RBAC ceilings, independent approval, MFA/replay protection, immutable snapshots, atomic writes, exact decimal handling and audit history.
- Validate persistence and migrations against disposable PostgreSQL, including concurrency, rollback, backup/restore and restart.
- Complete deployed preview verification only after authorized Preview-scoped database configuration and exact origin allowlist are supplied.
- Complete Windows installer/service/distribution and clean-machine lifecycle proof.
- Keep Classic, Purity and Aura behavior and appearance independently regression-tested.

### C. Human acceptance — cannot be replaced by automated tests

The release workflow in `scripts/beta-release.mjs` requires all 188 manual rows, all 218 UAT rows, all 10 hosting checks, same-run automated QA and security evidence. Rows require reviewer, evidence and note. Historical `POLICY_BLOCKED` steps can only be accepted as `APPROVED_SIM_LIMIT` with documented human acceptance; other manual rows require PASS or APPROVED_ALTERNATIVE. UAT rows require PASS. Do not seed or prefill acceptance with assumed outcomes.

## Iteration plan

1. **CP101A — blocker audit (this checkpoint):** freeze the release decision and distinguish policy, engineering, infrastructure and human-acceptance blockers.
2. **CP101B — policy-independent product audit:** trace critical cash, stock, BNS/BNB, shift, reporting and audit flows from UI through API to persistence; produce prioritized defects with exact source/test evidence. No policy-dependent posting.
3. **CP101C+ — bounded remediation batches:** fix one coherent high-risk workflow at a time, add negative and regression tests, run targeted checks and the exact-SHA CI gate. Do not duplicate already-passing expensive checks locally.
4. **Infrastructure release candidate:** deployed preview/PostgreSQL, Windows installer and lifecycle, backup/restore, security and browser evidence.
5. **Formal acceptance:** execute and document the full 188/218/10 evidence inventory with authorized reviewers.
6. **Release decision:** independent review of every blocker and explicit operator authorization. Only then consider main merge, production, commercial launch, and demo.

## Immediate next task

CP101B should inspect the current implementation of cash requests/approval, shift close/release, BNS/BNB settlement, and stock/ledger invariants. Prefer the most consequential policy-independent defect. If the only remaining defect depends on unresolved accounting policy, stop and document the exact decision required rather than inventing a rule.

## Non-goals

- No demo route or marketing work.
- No accounting-policy invention or regulatory-field fabrication.
- No weakening of release gates, test assertions, authorization ceilings or financial controls.
- No production deployment, real data, real funds, or merge to `main`.
