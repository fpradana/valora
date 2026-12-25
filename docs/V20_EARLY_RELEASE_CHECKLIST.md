# Early release scope and go/no-go (CP34)

Goal: feature freeze for an invited, synthetic-data preview; no real funds, customer documents, regulator submissions, or production certification. This is an implementation proposal, not release approval. Build identity retained at 0.99.139-ui.22. CP34 is not a new runtime acceptance run.

## Proposed remaining batches
- CP35 / iterations 102–104: consolidate actual SINTA acceptance gaps (use the existing 188-step trace and 218-case UAT inventory); freeze new features, prepare five roles and isolated synthetic walkthrough, verify onboarding/feedback and recovery. Prioritize blockers over cosmetic work. Do not mark historical evidence as current.
- CP36 / iterations 105–107: restore locked dependencies on authorized Windows/local environment, run build, TypeScript, isolated Next HTTP health, browser standard/rich, PostgreSQL standard/rich, disposable scale and backup/restore, security and host checks. Fix failed cases and repeat. Perform human acceptance and record evidence. Iteration estimates are contingent; failure, missing environment, or unresolved acceptance extends schedule.

## Early local preview versus hosted closed beta
Local controlled preview: only after actual production build, isolated synthetic smoke, authorized tester access and approval; no public access. A local preview is not the hosted closed beta and not permission to bypass security or policy.
Hosted closed beta: existing `scripts/beta-release.mjs` requires all manual acceptance and UAT rows, hosting checks, verified same-run automated QA evidence and security evidence. `docs/BETA_RC137_SINTA_ACCEPTANCE.md` records 0/188 acceptance and 103 partial-step reviews in its historical inventory. Current acceptance remains unverified; do not infer current completion from file references. All 218 UAT cases are required by that gate, not merely selected critical ones. No relaxation of release gates. Approved simulation limitations require human acceptance. The 6–9 iteration estimate refers to implementation and preparation toward a candidate, not guaranteed execution of all human acceptance.

| Gate | Required evidence | CP34 status |
|---|---|---|
| Unit/HTTP | Exact inventory; release gate requires a single complete log | See CP34 logs; sharded results are not gate approval |
| Dependencies | npm ci on authorized isolated environment | BLOCKED locally; dependencies absent |
| Runtime | npm run build; TypeScript; Next health | NOT RUN |
| Browser | Existing 261 standard + 7 rich target; exact current evidence | NOT RUN |
| PostgreSQL | 48 integration tests, standard/rich migration and canonical integrity, scale, backup and restore | NOT RUN |
| Security | Existing JSON, PostgreSQL, browser and release evidence checks | NOT RUN on CP34 |
| User workflows | SINTA acceptance 188, UAT 218; named reviewer and evidence | NOT RUN on CP34 |
| Hosted access | Tenant isolation, unique invites, HTTPS, restricted ingress, credential handling, backup/reset and revocation | NOT RUN |
| Visual | Check all active role dashboards, transaction, ledger, report, compliance, administration across Classic/Purity/Aura at 1440/1280/1024; flag blockers; compare Figma with current screenshots | NOT RUN |

Go only after applicable current evidence and operator approval; no external launch from this source ZIP alone. Keep official filing and final HPP/financial posting policy restrictions unchanged. No paid services or real data required for local validation.
