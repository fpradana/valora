# VALORA — CP107/CP110/CP111-112 iterations done; CP108 evidence; release NO-GO

- Exact candidate `4aaa83647249c95ac8f5b3678d1d09c56ece9757` on `work/cp101-release-readiness` (sprint batch `ce4ea2e` + CP109 fixes). Batch: CP107 evidence report (47 rows, 622 refs, 0 missing; 18 synthetic-evidence, 14 policy-blocked-official, 47 manual-UAT pending), DG-09 help-manual registry, DG-12 import negative-stock simulation (posting never permitted).
- CP107 DG-09/DG-12 wired: role-scoped manual + in-app notifications API/UI, negative-stock simulation API/UI in import workflow (never posts, correction queue, actor/tenant isolation, audit event). CP108 evidence matrix (theme x viewport x role, computed contrast/focus/overflow) + remediation; honest ~93/92/91 vs 95 — NOT closed; contrast/sub-12/overflow measured 0 per theme, state captures done.
- CP109: Inno Setup installer proven on windows-latest at exact candidate: lifecycle QA 25/25 PASS (install/health loopback/backup-restore/upgrade persistence/uninstall preserves data), artifact uploaded. Signing/SmartScreen + owner-PC run open.
- CP110 code readiness: env validation fail-closed remotely (binding/persona/password/origins/QA vars), demo/profiles remote-off, DATABASE_URL TLS required, security/cache headers, robots noindex, error pages. Hosting target still BLOCKED on owner. CP111/CP112 rehearsal trace map 416 rows; formal 188/218/10 still NOT_RUN, no sign-off claimed.
- Verification: exact candidate 4aaa836 CI all SUCCESS (Baseline 52535267771, PostgreSQL 52535267703, Security 52535267889, Windows 52535267526). Iteration batch local regression 1668/1668 PASS 0 skipped, build PASS; CI rerun on pushed batch required.
- CP113 manifest `docs/RELEASE_CANDIDATE_MANIFEST.md`; CP114 decision **NO-GO**. Production/Commercial HOLD; no main merge/tag/deploy without owner authorization.

## Previous evidence
# VALORA — CP106 verified; CP107 active

- Exact candidate `b7566a27e621ab57147ea3a5a8d74d0685b9b36f`: Drizzle ORM pinned 0.45.4 with registry-verified integrity; GHSA-gpj5-g38j-94v9 remediated. Final npm audit zero vulnerabilities (zero HIGH/CRITICAL).
- [Baseline](https://github.com/fpradana/valora/actions/runs/52348296250), [PostgreSQL](https://github.com/fpradana/valora/actions/runs/52348296325), [Security](https://github.com/fpradana/valora/actions/runs/52348296393) all SUCCESS; JSON HTTP, PostgreSQL/browser security and evidence upload PASS.
- CP107 active: reconcile all 47 SINTA trace requirements against implementation and actual evidence; preserve unresolved policy/manual dispositions.
- Production/Commercial HOLD; no main merge, deployment, real funds/data or policy invention. Scope frozen.

## Previous evidence
# VALORA — CP105A/CP105B verified; CP106 active

- Exact candidate `78a7948706aaf5d132e74b39dcd5d43aefe5677b`: 1641/1641 regression, zero failures/skips, build and QA summary PASS. [Baseline](https://github.com/fpradana/valora/actions/runs/52340416608).
- PostgreSQL matrix 3/3 PASS, CP91 profile 12/12, DEV29 competing settlements/handover and DEV96 late SQL rollback 2/2, zero skips; recovery checksum, migration and cleanup PASS. [PG](https://github.com/fpradana/valora/actions/runs/52340416636).
- CP105A and CP105B synthetic runtime exit evidence verified. No production recovery or release claim.
- CP106 active: security and financial integrity, no unresolved critical/high findings with runtime evidence.
- Production/Commercial HOLD. Scope frozen; no main merge, deployment, real data/funds or policy invention.

## Previous evidence
# VALORA — CP105 runtime evidence verified; concurrency exit review active

- Candidate `8ccb1acc8361c7db80942fcee08db5d45b4cf3ce`: baseline 1641/1641 PASS, zero failures/skips, build and QA summary PASS. [CI](https://github.com/fpradana/valora/actions/runs/52335214277).
- PostgreSQL matrix 3/3 PASS; CP91 profile 12/12 including CP105A concurrent idempotent draft and rollback. [CI](https://github.com/fpradana/valora/actions/runs/52335214247).
- CP105B logical restore rehearsal PASS: 4 transactions, 2 ledger entries, 29 events, checksum match, overwrite and invalid backup denied, migration and both database cleanups PASS, source integrity PASS.
- Prior billing-blocked runs did not execute; successful rerun after visibility change to public. No production data permitted.
- CP105A exit review still requires explicit posting-race and late-persistence rollback evidence; do not infer these from draft rollback. CP105B synthetic recovery evidence verified; no production disaster recovery claim.
- Production/Commercial HOLD. Scope and acceptance unchanged.

## Previous evidence
# VALORA — CP104C verified; CP105A active

- Exact candidate `533bfd37be4b54adbab4728eaa2da473c28f5cc2`: 1,641/1,641 regression, zero failures/skips; build, HTTP smoke, TypeScript and QA summary PASS. [Baseline](https://github.com/fpradana/valora/actions/runs/52330246532).
- PostgreSQL matrix 3/3 PASS. [Gate](https://github.com/fpradana/valora/actions/runs/52330246467).
- CP104C stale SIPESAT preview rejection and immutable saved snapshot tested using authorized actor; Manager denial retained. Envelope v2 binds stored export capability; current authorization remains separate.
- CP105A active: actual PostgreSQL races, replay, atomicity and ledger invariants. CP105B recovery follows only after gate.
- Scope frozen: [PRD](PRD_V1.0.md), [roadmap](ROADMAP_V1.0.md), [acceptance](RELEASE_ACCEPTANCE_V1.0.md), [backlog](BACKLOG_V1.1.md). No new features or demo.
- Production/Commercial HOLD. No main merge, deployment, real data/funds or policy invention. Open gates: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows lifecycle, approved financial policy.

## Previous verified baseline
# VALORA — CP104B — immutable report snapshot envelope seal (verified)

- Branch `work/cp101-release-readiness`; exact code/test candidate `539c435ac4226b8a95db17bf58f9c601d10024ff`.
- CP103D verified baseline: 58/58 targeted; 1,637/1,637 consolidated regression; build, HTTP smoke, TypeScript, QA artifact PASS; PostgreSQL matrix 3/3 PASS.
- CP104A: history listing and detail lookup both validate snapshot content and envelope metadata (canonical report label, tenant/actor/scope, status, official policy marker, canonical snapshot timestamp). Failed reads do not mutate events.
- CP104B: newly created snapshots now carry `envelope_version=1` and SHA-256 `envelope_hash` over canonical snapshot envelope/content metadata, including source `as_of`, report label, identity/scope, note, filter, metrics, columns/rows, preview hash and snapshot timestamp. JSON key reordering is canonicalized.
- `internal_export` is deliberately excluded from content seal: it is a capability/policy field, not report content. Export still requires both stored capability and current role/report catalog authorization; a stored flag cannot unlock restricted Compliance reports. Beta export remains synthetic-only and watermarked.
- Legacy snapshots without envelope fields remain readable under their prior fingerprint/metadata checks; newly saved snapshots are sealed. Backup validation also invokes the stored snapshot validator.
- Adversarial tests cover row/label/as_of/note/actor/tenant/scope/timestamp/status/hash tampering, malformed flags, legacy compatibility, export policy separation and actor/tenant/branch isolation.
- Exact candidate full baseline 52326770076 SUCCESS: consolidated regression 1,640/1,640 PASS; build, targeted checks, Production HTTP smoke, TypeScript, QA summary artifact PASS. [Baseline](https://github.com/fpradana/valora/actions/runs/52326770076).
- PostgreSQL matrix 52326769991 SUCCESS 3/3 (BANK84, RBAC74, CP89/CP91). [PostgreSQL gate](https://github.com/fpradana/valora/actions/runs/52326769991).
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.
- Next: CP104C adversarial export payload/authorization coverage; CP105 PostgreSQL concurrency, backup/restore and recovery.
- Release gates remain open: 188 manual, 218 UAT, 10 hosting, deployed preview/DB, Windows installer lifecycle, approved financial policy.

## v1.0 release governance
Scope frozen: [PRD](PRD_V1.0.md), [roadmap](ROADMAP_V1.0.md), [acceptance](RELEASE_ACCEPTANCE_V1.0.md), [backlog](BACKLOG_V1.1.md). Next CP104C; 12 planned iterations through CP114. No new features, no demo until main product acceptance. Formal manual/UAT evidence remains open; CP107 performs row-level reconciliation.
