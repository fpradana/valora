## Owner acceptance phase (2026-12-29)

- CP108 final batch: touch/focus/identity polish; measured contrast/sub-12/overflow 0 all themes; honest ~94/93/92, 95 not claimed, owner visual acceptance pending.
- QA/UAT package: `docs/OWNER_QA_UAT_PACKAGE.md` + `.csv` (416 rows, order/expected/evidence/reviewer columns). Formal NOT_RUN.
- Installer artifact from exact candidate run 52555927353: valora-windows-installer 26.6MB.
- Feature development stopped; owner acceptance phase. Release **NO-GO**.

## Final engineering closure batch (2026-12-29)

- CP108: contrast fail cells 0, sub-12px 0, overflow 0 per theme (96-cell matrix); keyboard focus 11-12/12; state captures via `scripts/cp108-states.mjs`. Honest ~93/92/91 vs 95, owner visual acceptance pending.
- CP110: health uses lightweight PgStore.ping (no state lock/load), pool error handler + idle/query timeouts + application_name, .nvmrc pin.
- Acceptance: `docs/OWNER_CLOSURE_CHECKLIST.md` one-session owner sequence; rehearsal trace unchanged, formal NOT_RUN.
- Windows workflow now triggers on app/src/package changes so installer lifecycle reruns on exact candidate.
- Release **NO-GO**; no main merge/tag/deploy.

## CP107/CP108/CP110/CP111-CP112 iteration batch (2026-12-29)

- CP107: DG-09 manual/notifications + DG-12 negative-stock simulation wired API+UI (Classic/Purity/Aura), authorization/negative/tenant/maker-checker tests. Classic operations hash manifest updated for this deliberate feature change.
- CP108: evidence harness `scripts/cp108-evidence.mjs` matrix + contrast/focus/min-text remediation; honest ~88/86/84, gate 95 NOT met.
- CP110: env-config fail-closed remote guards, TLS sslmode, headers/robots/error pages, env-check CLI. Target/credentials still owner-blocked.
- CP111/CP112: rehearsal trace map 416 rows (`scripts/cp111-cp112-rehearsal.mjs`); formal NOT_RUN unchanged, human sign-off null.
- Local regression 1668/1668 PASS, build PASS. Release **NO-GO**; no main merge/tag/deploy.

## CP109 lifecycle proven at exact candidate 4aaa836 (2026-12-29)

- Sprint batch pushed as `ce4ea2e`; CP109 fixes via owner-session web UI: `91122b0` stage symlink materialize, `e6baa1b` workflow trigger path, `9e0cd3c` Inno comment brace nesting, `4aaa836` lifecycle QA no-Wait (Start-Process -Wait waits descendants; poll health).
- CI exact candidate `4aaa83647249c95ac8f5b3678d1d09c56ece9757` all SUCCESS: Baseline 52535267771, PostgreSQL 52535267703, Security 52535267889, Windows 52535267526 (lifecycle 25/25, artifact 27.9MB).
- Manifest regenerated for exact candidate: automated-regression gate PASS, cp109-windows PARTIAL (signing/SmartScreen + owner-PC open), decision still **NO-GO**, 9 mandatory gates open.
- Next iterations: CP107 DG-09/DG-12 UI wiring, CP108 rubric 95/theme browser QA, CP110 code-level readiness, CP111/CP112 automation. No main merge/tag/deploy.

## CP107–CP114 autonomous sprint batch (2026-12-29, base a1b8a5a)

- CP107: `scripts/cp107-evidence.mjs` + `docs/CP107_RECONCILIATION_REPORT.md` (47/47, 622 refs 0 missing, formal UAT NOT_RUN 47/47; dispositions 18 synthetic-evidence / 14 policy-blocked / 47 manual pending). DG-09 `src/help-manual.mjs`, DG-12 `src/import-negative-stock.mjs` (simulation only). UI wiring for both still open.
- CP108: rubric + honest 82/80/78 vs 95, contrast token fix, mobile KPI wrap fix screenshot-verified. Not closed: fork/token/evidence-matrix work remains.
- CP109: Inno installer + windows-latest lifecycle CI prepared, unproven until CI/owner run. CP110 runbook only, target BLOCKED. CP111 188 NOT_RUN, CP112 218+10 NOT_RUN (`docs/CP111_CP112_RECONCILIATION.md`).
- CP113 manifest generated; CP114 **NO-GO**. Local 1656/1656 PASS, build PASS. Next: push [batch-gate], verify Baseline/PG/Security/Windows CI, owner decisions (policy, APPROVED_SIM_LIMIT, hosting target, signing, manual/UAT signoff).

## CP104B — immutable report snapshot envelope seal (verified)

- Exact code/test candidate `539c435ac4226b8a95db17bf58f9c601d10024ff` on `work/cp101-release-readiness`.
- CP104A validates report history and detail read envelope/content; CP104B seals newly created snapshots with `envelope_version=1` and canonical SHA-256 envelope hash.
- Hash binds report code/label, definition, filter, source `as_of`, columns/rows, unique count, note, metrics, preview hash, tenant/actor/scope, status, official policy marker and saved timestamp. Key ordering is canonicalized.
- `internal_export` intentionally remains a separate capability field; current catalog authorization remains mandatory on export. Compliance beta exports remain synthetic-only/watermarked.
- Legacy unsealed snapshots retain prior compatibility checks; newly created snapshots are sealed. Backup validation uses the stored-report validator.
- Adversarial tests cover metadata/content tampering and export policy separation.
- Full baseline 52326770076 PASS: 1,640/1,640 regression; build, HTTP smoke, TypeScript, QA summary PASS.
- PostgreSQL matrix 52326769991 PASS 3/3.
- No main merge/deployment. Production/Commercial HOLD.

## CP104A — report snapshot envelope integrity (verified)

- Exact candidate `f489545d6cba9a5e44794177d0f65827dc9b705e` on `work/cp101-release-readiness`.
- Snapshot history listing and detail reads now share content + envelope validation: canonical label, actor/tenant/scope, status, official policy marker and canonical ISO timestamp.
- Export authorization remains separate: stored flag alone never authorizes; endpoint also checks current role/report catalog. Compliance beta-export remains synthetic-only/watermarked.
- Negative tests cover altered label/rows/timestamp/official status/malformed export flag/status and actor/tenant/branch isolation. Failed reads do not append audit events.
- Full baseline 52325609822 PASS: 1,639/1,639 regression, build, HTTP smoke, TypeScript and QA summary PASS.
- PostgreSQL matrix 52325609802 PASS 3/3 (BANK84, RBAC74, CP89/CP91).
- Intermediate test-fixture failure corrected by seeding history; final full regression is green.
- No main merge/deployment. Production/Commercial HOLD.

## CP104A — report snapshot envelope integrity

- Code/test candidate `4d00e8fad73365f1c9794cccc042e4e8458032ea` on `work/cp101-release-readiness`.
- History listing and detail reads now share snapshot envelope/content validation: canonical label, actor/tenant/scope, status, official policy marker and canonical ISO timestamp.
- Export authorization remains distinct. Stored flag alone never authorizes; endpoint also checks current role/report catalog. Compliance beta export remains synthetic-only/watermarked.
- Added tampering tests for label, timestamp, official status, malformed export flag and status; isolation tests for actor, tenant and branch.
- Build, HTTP smoke, TypeScript and targeted baseline PASS on run 52324454339. Consolidated regression was skipped on that source commit; docs batch-gate requests full regression before acceptance.
- Previous first full attempt found one expected-code mismatch between integrity failure and EXPORT_BLOCKED. Fixed by separating integrity from policy; test expectation preserved. Final batch regression pending.
- No main merge/deployment. Production/Commercial HOLD.

## CP103D — cash-chain actor, review and orphan-ledger integrity (verified)

- Exact code/test candidate `b186f1cd6846106c87bba2a5a4c9dbdf2bafed91` on `work/cp101-release-readiness`.
- CP103B validates canonical active cash event actors, allowed roles and tenant/branch/location scope.
- CP103C adds independent variance review to the cash chain; validates link, uniqueness, reviewer separation, Manager/Admin role, nonzero discrepancy, decision/reason and chronology.
- CP103D detects orphan cash settlement ledger entries only when ledger lines touch `CASH_PHYSICAL`; bank-only clearing is excluded intentionally.
- Exact-SHA baseline 52280895204 PASS: targeted suite 58/58, consolidated regression 1,637/1,637, build, HTTP smoke, TypeScript and QA artifact PASS.
- PostgreSQL matrix 52280818853 PASS 3/3 (cp89/cp91, RBAC74, BANK84). No CP103B-D database schema/adapter changes.
- Production/Commercial HOLD. No main merge/deployment, real data/funds, policy invention or demo.

## CP103D — cash-chain actor, review and orphan-ledger integrity

- Exact candidate `db49237d5e37e43c5ff9dc6dca639714b35905af` on `work/cp101-release-readiness`.
- CP103B: all cash event actors must be canonical active accounts, role-authorized per event type, and in tenant/branch/location scope.
- CP103C: cash variance review is included as non-mutating audit evidence; validate link, uniqueness, reviewer independence, Manager/Admin role, nonzero discrepancy, decision/reason and timestamp order.
- CP103D: orphan settlement ledger entries are detected only where a ledger line touches `CASH_PHYSICAL`; bank-only clearing entries are excluded intentionally.
- Latest exact-SHA baseline 52280413707 SUCCESS: targeted tests 57/57 PASS, build PASS, HTTP smoke PASS, TypeScript PASS, QA summary upload PASS. Consolidated regression skipped (no batch-gate marker); next docs marker will request full regression.
- CP103A prior full regression 52278581390 PASS; PostgreSQL matrix 52278581475 PASS 3/3. CP103B-D contain no DB schema/adapter changes; latest PG matrix 52279862914 PASS 3/3 at prior checkpoint.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP103A — cross-domain cash/stock proof actor integrity (fixture correction pending)

- Latest candidate `9ac304cc892b9be276e21a31a2eb17fb0ef1c5d6`.
- CP103A validates active canonical SuperAdmin maker and active canonical in-scope Manager reviewer for cross-domain operational reconciliation proof. Tests cover forged reviewer, inactive, wrong role, foreign tenant, wrong branch, inactive maker and maker scope drift.
- Full regression 52278142818: 1,624/1,629 PASS. Five failures were all in `beta-lku-opening108.test.mjs`; stock adjustments in its test fixture used raw `seed()` without `initAuth()`, so canonical accounts did not exist. Fixed fixture to use `initAuth(baseSeed())`, matching production; no production validation relaxed.
- CP102F baseline 52277511721 PASS (targeted tests, build, HTTP smoke, TypeScript), PostgreSQL 52277551430 all three profiles PASS. CP102E baseline 52277230475 PASS (48/48), PostgreSQL 52277001778 PASS.
- Fresh exact-SHA baseline, full regression and PostgreSQL matrix pending for corrected fixture.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP103A — cross-domain cash/stock proof actor integrity (CI pending)

- Latest code/test candidate `162a41cec4ee4310cce0ec55e17b779bbf74bc58`.
- Strengthened `permission-financial-reconciliation-v20.mjs`: maker must be active canonical SuperAdmin in tenant/scope; operational approver must be active canonical Manager in tenant/scope. Reviewer can no longer be an arbitrary nonempty actor ID.
- Tests cover reviewer forged ID, inactive, wrong role, foreign tenant, wrong branch; inactive maker and maker scope drift. Test fixture avoids invoking reviewer directory with intentionally invalid identity context.
- Latest baseline 52278142818 and PG matrix 52278142654 pending/queued. Full regression requested via [batch-gate]. Earlier CP102F baseline 52277511721 PASS (targeted tests, build, HTTP smoke, TypeScript); PG matrix 52277551430 PASS all three jobs. CP102E baseline 52277230475 PASS (48/48, build, HTTP smoke, TypeScript), PG 52277001778 PASS.
- Cross-domain proof validates workflow, review, settlement, simulation ledger, cash balance, handover and stock movement; it does not authorize accounting posting.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP103A — cross-domain cash/stock proof actor integrity (CI pending)

- Branch `work/cp101-release-readiness`; candidate `da10c15c465306db1767d3574bcca367c3be946e`.
- CP103A strengthens `permission-financial-reconciliation-v20.mjs`: the maker must be an active canonical SuperAdmin account in tenant/scope; the operational approver must be an active canonical Manager account in tenant/scope. This closes the gap where `REVIEW_DECISION.actor` only had to be nonempty and different from creator.
- Tests added for reviewer forged ID, inactive, wrong role, foreign tenant, wrong branch and inactive maker. Full regression + PG matrix pending after batch-gate marker.
- CP102F baseline 52277511721 SUCCESS (targeted tests, build, HTTP smoke, TypeScript); PG matrix 52277551430 SUCCESS all three jobs. CP102E baseline 52277230475 PASS (48/48, build, HTTP smoke, TypeScript), PG 52277001778 PASS.
- Cross-domain proof continues to validate workflow, review, settlement, simulation ledger, cash balance, handover and stock movement; it does not authorize accounting posting.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP103 — cross-domain cash/stock transaction reconciliation (next)

- CP102F candidate `350c9e532185f981b4594e0bf68d32759a2a5312`; baseline 52277511721 SUCCESS (targeted tests, build, production HTTP smoke, TypeScript). PostgreSQL gate 52277551430 SUCCESS (cp89/cp91, RBAC74, BANK84) on docs marker 5137eba013d18c7d07703c4f101879854cc9eee8 containing CP102F source.
- CP102F transfer chain checks canonical maker (Manager/Admin), canonical receiver (Manager/Admin/SuperAdmin), account scope, event branch/location, and separation of maker/receiver; tests forge tenant, branch, role.
- CP102E baseline 52277230475 PASS (48/48, build, HTTP smoke, TypeScript), PostgreSQL 52277001778 PASS.
- CP102D stock adjustment actor/evidence verified; CP102B/C shift opener/closer actor/scope guards implemented.
- Next inspect transaction -> inventory reservation/physical handover -> cash settlement/ledger links and harden only missing invariants with conservation and negative tests.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102F — stock transfer maker/checker integrity (CI pending)

- Branch `work/cp101-release-readiness`; candidate `350c9e532185f981b4594e0bf68d32759a2a5312`.
- CP102F transfer chain validates dispatch maker canonical account, Manager/Admin role and scope; receipt validates canonical receiver account, Manager/Admin/SuperAdmin role and event tenant/branch/destination-location scope, plus independent maker/receiver identity.
- Negative tests forge maker and receiver tenant, branch and role.
- CP102E exact-SHA baseline 52277230475 SUCCESS at `c30c975f674a6c01a1574c5431fdd4d560f42dfc`: 48/48 targeted tests, build, production HTTP smoke and TypeScript PASS. PostgreSQL 52277001778 SUCCESS at `4e36d7e3f872b064ef5113e119c0c4a9b87e0c0b`, including CP102E implementation; subsequent c30 change is test-only sentinel correction.
- CP102D baseline 52275885962 SUCCESS. CP102F current baseline + PG pending.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102E — stock count snapshot and maker/checker integrity (corrected CI pending)

- Latest candidate: corrected signed-variance regex and scoped Manager self-review fixture; exact SHA is the current branch head after marker.
- First baseline 52276383806 FAILED 46/48. Root causes were test-side: over-escaped regex rejected signed/positive digit variance; self-review test attempted Manager count outside location scope. Corrected the regex and set Manager test account/location scope. No production authorization check relaxed.
- Stock chain validates canonical recorder account/scope; snapshot fingerprint; canonical stock row and denomination identity; physical/reserved and signed variance arithmetic; MATCHED/VARIANCE consistency; independent Manager/Admin review and single decision. Negative tests include forged actors, self-review, duplicate review, variance and metadata tampering.
- Prior CP102D baseline 52275885962 SUCCESS; CP102D PostgreSQL 52275923397 SUCCESS. CP102E PG 52276415246 SUCCESS at earlier marker before final corrections; new exact-SHA baseline/PG pending.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102E — stock count snapshot and maker/checker integrity (CI pending)

- Branch `work/cp101-release-readiness`; candidate `19b31276079d129210c5cc31d76c60609270bc97`.
- Inventory chain validates stock count recorder canonical account and scope; row IDs and branch/location/denomination metadata; reconstructed snapshot SHA-256; physical/reserved values; signed variance arithmetic; status consistency; and independent Manager/Admin review with unique terminal decision.
- Negative tests: forged recorder, forged reviewer, self-review, duplicate review, altered variance, altered denomination metadata.
- CP102D exact-SHA baseline 52275885962 SUCCESS at `2f5daefcffeb83acb86b413362c87f378cd82c0b`: targeted test step, build, production HTTP smoke and TypeScript PASS. PostgreSQL 52275923397 SUCCESS at `53fb7857f9870f5e16ebf54bcc562c68216056fa` (docs-only trigger includes CP102D source/tests).
- Latest CP102E CI pending. No production/commercial release, main merge, deployment, real data/funds or policy invention.

## CP102D — stock adjustment authorization and evidence (CI pending)

- Branch `work/cp101-release-readiness`; candidate `2f5daefcffeb83acb86b413362c87f378cd82c0b`.
- Inventory chain now validates canonical actor account and tenant/branch/location scope for snapshot-backed `STOCK_ADJUSTED` events; actor must be Manager/Admin. Persisted reason and evidence must both be nonempty and within 200 chars.
- Added negative tests for forged Teller actor, out-of-scope Manager and missing evidence. Stock-chain tests now initialize canonical demo accounts via `initAuth(baseSeed())`, matching production state.
- CP102B/C cash-chain validates shift opener account scope and closer authorization; test fixture corrected to initialize canonical auth accounts.
- Earlier CI 52273961098: 38/42 passed; four failures were caused by missing `s.accounts` in unit fixture. CP101D orphan transfer fail-closed test passed. No production guard was relaxed.
- Prior baseline 52275736730 and PG 52275763349 do not include CP102D. Latest exact-SHA CI pending after marker commit.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102C — shift identity and scope integrity (fresh CI pending)

- Branch `work/cp101-release-readiness`; latest source/test candidate `eedccfe543dccb29b70e09292d840227a5abdc56`.
- Production validator now checks shift opening actor account scope and closing actor authorization (operator or in-scope Manager). Test fixture previously used bare `domain.seed()` without canonical auth accounts; baseline 52273961098 showed 4 fixture failures because `s.accounts` was undefined. Corrected test helper to call `initAuth(baseSeed())`, matching production state initialization. No production check weakened.
- CP101D orphan dispatch/receipt aggregate deletion test passed in same run; overall 42 tests, 38 passed, 4 failed due account fixture.
- PostgreSQL run 52274014944 SUCCESS at older docs-only SHA 5f8c2a3dd3abecebde4d82e778e9fe7322b95cde; not evidence for latest code. Fresh exact-SHA baseline and PG matrix pending.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102C — shift identity and scope integrity (CI pending)

- Branch `work/cp101-release-readiness`; latest code candidate `da995dfba679663b6f24e2a4d76b7b2f0248d28a`.
- CP102B: shift close event actor must be the operator or an in-scope Manager. Negative cases cover unrelated Teller and out-of-scope Manager; positive case verifies an in-scope Manager can close.
- CP102C: shift opening event now verifies canonical operator account remains in event scope (tenant/branch/location), not just that its ID equals the shift.operator field. Test changes operator account tenant and expects `SHIFT_MISMATCH`.
- CP101D orphan transfer: missing aggregate already fails closed in `scopedMovementDirectory`; tests expect `STOCK_HISTORY_INVALID`.
- Cash chain retains exact simulation clearing accounts/policy, orphan funding ledger and duplicate ledger validation.
- Latest code needs exact-SHA baseline + PostgreSQL batch. Earlier baseline 52273833195 predates CP102C; no current-code PASS claim.
- Production/Commercial HOLD. No main merge/deployment, real data/funds, policy invention or demo.

## CP102B — shift close authorization integrity (CI pending)

- Branch `work/cp101-release-readiness`; latest source candidate `379ac133b581ac6f8caca5f96982d724e32b7642`.
- New integrity check: close event actor must be the shift operator or a Manager account in the event's tenant/branch/location scope. This mirrors `closeScopedShift` permission. Tests: unrelated Teller denied in chain, out-of-scope Manager denied, scoped Manager accepted.
- Cash ledger hardening: exact simulation clearing accounts/policy, orphan cash funding ledger, duplicate ledger. CP101D orphan transfer aggregate removal already fails closed via `scopedMovementDirectory` (`STOCK_HISTORY_INVALID`); test asserts this rather than unreachable projection.
- Previous baseline 52273748499 at 7e0e125041134be51416633159198c203b39e4d6 predates positive Manager test. Fresh exact-SHA baseline and PG batch queued after marker commit.
- No main merge/deploy, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP102B — shift close authorization integrity (CI pending)

- Branch `work/cp101-release-readiness`; candidate `7e0e125041134be51416633159198c203b39e4d6`.
- Shift chain previously checked close event status/time but did not verify actor authorization. It now requires actor to be the shift operator or a Manager account scoped to the event's tenant/branch/location, matching operational permission. Negative tests cover unrelated Teller and out-of-scope Manager.
- CP101D correction: missing transfer aggregate already fails closed in `scopedMovementDirectory`; removed unreachable projection code and test explicitly expects `STOCK_HISTORY_INVALID` for missing dispatch/receipt aggregate.
- Cash chain checks exact simulation clearing pair/policy, orphan funding ledger and duplicate ledger. Earlier targeted cash-chain suite 12/12 passed at candidate 34351b05146a56fbdd576557e82325bad48c9989.
- Previous baseline 52273266974 at 34351b05146a56fbdd576557e82325bad48c9989 failed only CP101D assertion (37/38 tests passed). Corrected CP101F run 52273502714 and PG run 52273536841 do not include CP102B source. Latest exact-SHA CI pending after marker.
- No main merge/deployment, real data/funds, policy invention, or demo. Production/Commercial HOLD.

## CP102B — shift close authorization integrity (CI pending)

- Branch `work/cp101-release-readiness`; candidate `9da16f7ec124fcc6645d6ca722607bd73a204da3`.
- Cash ledger validation covers exact simulation clearing pairs, simulation-only policy, orphan funding ledger, duplicate ledger entries.
- CP101D orphan transfer experiment corrected: `scopedMovementDirectory` already rejects transfer events with missing aggregate as `STOCK_HISTORY_INVALID`; unreachable projection removed; tests assert fail-closed for dispatch and receipt.
- New CP102B finding: chain validator did not verify close-event actor authorization. It now requires the closer to be shift operator or canonical account role Manager, matching `closeScopedShift` permission. Added test mutating close event actor to unrelated Teller and expects `SHIFT_MISMATCH`.
- Previous baseline run 52273502714 (f7a776f80d5a97d95fbef2842122b0b6d1434425) and PG run 52273536841 (7b396d231803812e8cf846952f709e3463a1e826) are not current code evidence. Latest exact-SHA CI pending after status marker.
- No main merge/deployment, real data/funds, policy invention or demo. Production/Commercial HOLD.

## CP101F — fail-closed verification correction (CI pending)

- Branch `work/cp101-release-readiness`; source candidate `f7a776f80d5a97d95fbef2842122b0b6d1434425`.
- CI failure found in run 52273266974: 37/38 targeted tests passed; CP101D orphan-transfer test failed with `STOCK_HISTORY_INVALID` from `scopedMovementDirectory`. This is existing fail-closed behavior. The attempted position-issue projection was unreachable and has been removed; client schema allowlist restored. Regression now asserts orphan dispatch and receipt aggregates fail closed.
- CP101B cash-ledger tests pass at prior candidate: exact account pair and simulation policy, altered clearing, BNS/BNB counterpart, orphan funding ledger and duplicate ledger checks.
- Fresh exact-SHA CI will be triggered by [batch-gate] status commit. No PASS claim until current candidate completes.
- Production/Commercial HOLD. No main merge/deploy, real data/funds, policy invention, or demo.

## CP101E — cash + inventory cross-record integrity (CI pending)

- Branch `work/cp101-release-readiness`; latest source candidate `1db9d91c5cee06e7786ed8e3f5fb6addadd3c0ed`.
- Cash ledger validation: CP101B checks exact account pair and simulation-only policy. CP101E additionally catches orphan cash funding ledger rows when both movement and event are absent. Added `ORPHAN_LEDGER_ENTRY` issue and response-schema allowlist entry; test deletes event+movement but preserves ledger and expects MISMATCH.
- Inventory transfer validation: CP101D catches dispatch/receipt events whose transfer aggregate was removed. Added `ORPHAN_TRANSFER_EVENT` and client response schema validation; tests cover dispatch-only and received transfer with aggregate removed, plus forged issue payload rejection.
- Targeted baseline includes both chain suites. Earlier exact-SHA PostgreSQL run 52272634285 SUCCESS on CP101B candidate. Full consolidated regression has not yet produced a PASS for the current candidate; previous run cancelled by subsequent pushes. Run 52273063709 was pending allocation; PG run 52273063550 queued/in progress before the latest CP101E commits.
- Latest source changes need fresh exact-SHA CI; do not reuse earlier run results as current candidate evidence.
- Production/Commercial HOLD. No main merge/deployment, real data/funds, accounting policy invention, or demo work.
- Next: fresh baseline, consolidated regression and PG matrix. Then audit cash settlement orphaning carefully (bank legs must not be misclassified as cash); otherwise continue operational shift and stock workflow controls.

## CP101D — cash + inventory integrity hardening (CI pending)

- Branch `work/cp101-release-readiness`; latest source `937add7033e487a8a6d2d6651c27b14a0b0d8922`.
- CP101B cash validator fix: exact ledger account pair and simulation-only policy checked against existing `finance.mjs` writers; negative tests for tampered funding clearing, BNS/BNB settlement counterpart and altered ledger policy. Earlier exact candidate `d9d126b8f77a029041bef4c1271e0e5ec83bef68`: baseline targeted cash-chain suite/build/HTTP smoke/TypeScript PASS; PostgreSQL matrix run 52272634285 SUCCESS. Full regression run 52272634202 still running at last poll.
- CP101D inventory finding: orphan transfer lifecycle events were ignored when their `stock_transfers` aggregate was absent. New validator emits `ORPHAN_TRANSFER_EVENT` on each affected stock position for orphan dispatch/receipt events. Client response validator accepts and validates this finding. Regression covers deleted aggregate after dispatch and after receipt.
- Baseline targeted workflow includes `tests/cash-chain9965.test.mjs` and `tests/stock-chain9964.test.mjs`. A new `[batch-gate]` commit is used to trigger baseline consolidated regression and the disposable PostgreSQL matrix on the latest candidate.
- No main merge/deployment, production credentials/data/funds, policy invention or demo work. Commercial/Production HOLD.
- Next: verify exact-SHA CI; remediate any test failure. Then inspect other transfer lifecycle invariants and stock adjustment authorization/audit consistency.

## CP101B — cash ledger semantic integrity (CI pending)

- Branch `work/cp101-release-readiness`; base CP101A docs branch; candidate `d9d126b8f77a029041bef4c1271e0e5ec83bef68`.
- Finding: `cashChain` previously checked one CASH_PHYSICAL line, balanced totals, delta and two-line shape, but did not validate the counterpart account or ledger policy. A tampered clearing account could pass cash-chain integrity.
- Change: `src/cash-chain9965.mjs` now validates exact debit/credit counterpart accounts derived from existing writers in `src/finance.mjs`, exact amount, and `SIMULATION_CLEARING_ONLY` policy for cash deposits/withdrawals and cash settlement events. No accounting policy, posting semantics, mutation formula, schema or UI changed.
- Regression: `tests/cash-chain9965.test.mjs` adds negative cases for altered deposit clearing account, BNS/BNB settlement counterpart, and altered policy. Test has been added to baseline targeted gate.
- CI workflows now include this branch. Baseline run 52272634202 and PostgreSQL matrix run 52272634285 are queued on exact candidate SHA; no PASS claim until completed.
- No main merge/deployment, real data/funds, production config or credentials. Demo remains parked. CP92 and formal release gates unchanged.
- Next: inspect CI exact-SHA; address failures. Then continue with cash-chain shift/settlement invariants and a bounded negative-test batch.

## CP101A — release blocker audit (development HOLD)

- Branch `work/cp101-release-readiness`; base `94eaedbd4809432f16129513e20f8710dc8a905b`; audit doc `docs/CP101A_RELEASE_BLOCKER_AUDIT.md`.
- Verified exact-SHA Actions baseline 52257682476 SUCCESS and PostgreSQL batch 52257682440 SUCCESS. PostgreSQL matrix jobs RBAC74, BANK84, CP89–91 all SUCCESS. These are legacy profiles, not full CP100 PostgreSQL runtime coverage. QA artifacts exist; their JSON contents were not independently inspected.
- Reconfirmed 188 manual acceptance = 0/188 actual; 103 partial-step reviews; 218 UAT NOT_RUN; 10 hosting checks NOT_RUN. Beta release gate requires all manual/UAT/hosting rows, same-run automated QA and security evidence.
- CP100J-B local evidence remains historical: 1,611/1,611 unit, 859/859 syntax, TypeScript/build, disposable PG19 migration/health/shutdown PASS. Deployed Vercel preview and actual remote DB connectivity NOT_RUN. CP100F Windows proof is engineering-only; installer/service/clean-VM/signing/ACL/DPAPI/upgrade/rollback/uninstall not accepted.
- CP90 financial contract is explicitly a proposal, not approved accounting policy. Final posting, HPP/COA, partial/mixed settlement and correction execution remain blocked pending authorized policy. Do not invent policy.
- No app code, migrations, tests, security settings, deployment configuration, production data or main branch changed. Demo PR remains parked; no merge/deployment.
- Next: CP101B policy-independent end-to-end trace of cash requests/approval, shift close/release, BNS/BNB settlement and stock/ledger invariants. Implement only the highest-risk verified engineering defect; add negative tests and run exact-SHA CI. Stop if correctness depends on unresolved policy.

## CP100J-B — remote persistent storage enforcement (development HOLD)

- Branch `work/cp100g-ci-architecture`; base `f5cb25d5c93f57ac7fa92ebd8f14d09bc60e7972`; tested source `5d51fce8a155f71ccc39e08c19b8d52550dc71e9`. Vercel remote storage requires `VERCEL_ENV=preview`, explicit `VALORA_STORAGE=postgresql`, and syntactically valid PostgreSQL `DATABASE_URL`. Missing, malformed, conflicting, implicit JSON, and production configurations fail closed. Local defaults and disposable QA URL guards retained. No auth, RBAC, financial, schema, dependency or deployment changes.
- `src/storage-config.mjs`, `src/runtime-store.mjs`, `src/api.mjs`: validate before public/API storage access, reject mismatched cached store, select PgStore, report actual cached storage mode in health, return generic 503 `STORAGE_CONFIGURATION_INVALID` on remote configuration failure, redact unexpected remote error logging. `tests/pg-transfer.test.mjs` and `tests/backlog73.test.mjs` cover configuration rejection, PgStore selection, no JSON side effects, actual JSON health despite changed environment, and CP100J-A origin policy. Existing preview JSON success assertions now test origin acceptance directly and API rejection with invalid storage; localhost HTTPS cookie assertions remain.
- Fresh local checks PASS: targeted 33/33; full regression 1611/1611; syntax 859/859 (build precheck); TypeScript; production build. PostgreSQL 19 fresh disposable loopback cluster: migration, local health, simulated Vercel preview health (same local PgStore), clean shutdown PASS. Actual Vercel deployment/network/database connectivity NOT_RUN; PostgreSQL integration matrix NOT_RUN for this checkpoint. Evidence `D:/AI/Sandbox/cp100jb-targeted.log`, `cp100jb-unit.log`, `cp100jb-build.log`, `cp100jb-tsc.log`, `cp100jb-pg-12838629739648759f5864c21f154642/` (init, migration, health, server logs).
- No environment secrets or deployment settings created or changed. Operator must provide authorized Preview-scope persistent PostgreSQL configuration and exact origin allowlist, then verify deployed runtime against an isolated synthetic database. Batch CI pending. CP92 policy-blocked; formal UAT NOT_RUN; Production/Commercial HOLD. No main merge.

## CP100J-A — engineering preview origin guard (development HOLD)

- Branch `work/cp100g-ci-architecture`; base `5850d086f8191292ed4e061db725d3efb70c92f5`; tested implementation `32767c83dec1d124c8618461dc50d0137adeec3f`. `src/request-security.mjs` preserves loopback behavior, non-loopback allowed only for `VERCEL_ENV=preview` with valid explicitly configured comma-separated exact HTTPS `VALORA_PREVIEW_ORIGINS`. URL/Host match, forwarded host/protocol corroboration only; preview mutations require exact Origin and same-origin Fetch Metadata. Missing/malformed allowlist, other deployment, HTTP, foreign origin, spoofing and production rejected. No auth/RBAC/financial/schema/dependency/deployment changes.
- Expanded `tests/backlog73.test.mjs` existing DEV73 HTTP origin test (unchanged total count), with secure preview login/session, negative requests and unchanged state on denial. Targeted 27/27, isolated JSON HTTP security 12/12 cleanup PASS, full regression 1611/1611, syntax 859/859, TypeScript and build PASS. Initial full run 1609/1611 failed fingerprint checks while test was edited; stable rerun PASS, no assertions weakened. Evidence `D:/AI/Sandbox/cp100ja-targeted-final.tap`, `cp100ja-security-http/SUMMARY.json`, `cp100ja-unit-final.log`, `cp100ja-syntax.log`, `cp100ja-tsc.log`, `cp100ja-build.log`.
- Actual Vercel preview NOT_RUN; no env secret/configuration or deployment change. Require Preview-scope exact allowed origins and actual runtime verification; no wildcard or public environment variable. Batch CI pending; CP100I prior runtime evidence remains pending. CP92 blocked, formal UAT NOT_RUN, Production/Commercial HOLD; no main merge.

## CP100I — PostgreSQL matrix QA envelope

- Workflow `.github/workflows/valora-postgres-batch.yml` now writes one exact-SHA `QA_SUMMARY.json` per matrix job, including install and runner outcomes. Uploads uniquely named 14-day artifacts.
- Detailed runner SUMMARY.json and existing test matrix preserved; no command, PG service, or trigger changes.
- Commits: `deaade421ba905894a7823b6c4ed1b78c18d62eb`, newline correction `a0f8ffd0fddf0dabb41a1fe865e0bd7fb696fe94`.
- Runtime validation pending; require genuine [batch-gate] push/manual run and inspect each matrix artifact. No PASS claim yet.

## CP100H — Actions summary first-run result + cancellation fix

- First run `52089420712` on SHA `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`: summary job SUCCESS and artifact uploaded, but build job CANCELLED during npm ci; regression NOT_RUN. Summary artifact correctly says BLOCKED.
- Artifact `17967649501`, SHA-256 `10e002e7e24027ab00a62194e560f3506d768598b686b8e2c9f94e3cee19fe23`; exact SHA identity matches.
- Likely cause: follow-up documentation commits landed while branch concurrency had `cancel-in-progress: true`; precise cancelling event not identified. Corrected baseline push trigger with `paths-ignore: ['**/*.md', 'docs/**']` in commit `696ee670f9756dbe8a3eaccce92776e6a8079f95`, preserving cancellation for superseded source pushes.
- Correction commit has no observable Actions push run via current GitHub connector. Need genuine git push/manual dispatch from Codex/Antigravity or GitHub UI to validate. Do not claim CI green.
- CP92 blocked; formal UAT NOT_RUN; Production/Commercial HOLD.

## CP100H — workflow QA summary implementation

- Implementation: `.github/workflows/valora-baseline.yml` adds `qa-summary` job after build/regression, always runs, writes and uploads `QA_SUMMARY.json` (14-day artifact).
- Commit: `b16cb3b0ee74ea5fe70b6aae4c31f71166991aea`; design/implementation doc updated at `1330a72a22631dc15fecb9bb15c98be5f40c9fa2`.
- Envelope includes exact tested SHA, branch/event/workflow/run ID+attempt, profile, runner declaration, and per-job statuses. success=PASS, failure=FAIL, skipped=NOT_RUN, cancelled/unknown=BLOCKED. `release_accepted=false` is fixed.
- No additional tests or PG execution added to ordinary pushes; existing batch-gate trigger preserved.
- Actions lookup for implementation SHA: baseline run `52089420712` queued; PostgreSQL run `52089420757` skipped (expected because no [batch-gate]). Need poll baseline and inspect actual uploaded JSON before claiming validated.
- No app/business/financial/DB schema changes. CP92 blocked; formal UAT NOT_RUN; Production/Commercial HOLD.

## CP100H — QA evidence contract audit (design only)

- Commit: `439adccd9a1207953ef43789fa94f7783ee81e5c`; document: `docs/CP100H_QA_EVIDENCE_CONTRACT_AUDIT.md`.
- Inspected existing `qa-preflight9969.mjs` + `preflight-evidence.mjs`, PostgreSQL summary writers, `release-gate99.mjs`, and package scripts.
- Important finding: a robust atomic synthetic preflight `SUMMARY.json` already exists. Reuse it; do not invent a competing schema. PostgreSQL runners also emit independent disposable-only summaries. The release verifier expects exact multi-folder evidence and must not be weakened.
- Keep fast baseline (targeted tests/build/HTTP smoke/TypeScript) distinct from full synthetic preflight (1,611 unit tests + benchmark + standard/rich seed checks) to avoid duplicate full-suite compute.
- Proposed next: workflow-level `QA_SUMMARY.json` as an index of exact SHA, profile, runner, job conclusions and artifact references only; never reinterpret release acceptance. Implement after genuine Actions push/run can be triggered and inspected.
- No workflow/application code changed in this checkpoint. Actions execution remains unverified. CP92 blocked; formal UAT NOT_RUN; Production/Commercial HOLD.

## CP100G — GitHub-centered CI architecture audit and branch activation

- Branch: `work/cp100g-ci-architecture`; base: CP100F standalone spike. Audit document: `docs/CP100G_CI_ARCHITECTURE_AUDIT.md`.
- Added `work/cp100f-standalone-spike` and `work/cp100g-ci-architecture` to the existing baseline workflow push branches. This makes the existing targeted tests, Next production build, HTTP smoke, and TypeScript job eligible on these isolated engineering branches.
- Added both branches to the existing PostgreSQL batch workflow branch allowlist. PostgreSQL jobs remain opt-in via commit message `[batch-gate]`; ordinary pushes do not start the DB matrix.
- No app code, database schema, migration, financial logic, production config, or release status changed. No `main` merge.
- Verified workflow files after write. Workflow-run lookup for the activation commit returned no run at query time; CI execution is therefore **PENDING / NOT VERIFIED**, not PASS. If no run appears, use the GitHub Actions UI to inspect branch/workflow eligibility before retrying.
- Next: CP100H adds a common sanitized `QA_SUMMARY.json` contract and a reusable fast-gate workflow, then validate it with an actual Actions run. Avoid repeating full regression locally; use CI for exact-SHA evidence.
- Release posture unchanged: CP92 policy-blocked; formal UAT NOT_RUN; Production and Commercial HOLD.

## CP100F — Windows standalone deployment proof (isolated spike, development HOLD)

- Branch `work/cp100f-standalone-spike`, base `d7ba01e9b791048d22bd5cbc79f0d671f16f6e61`, implementation `d9e9a9c15ebab9e8c42e9ab9cb037dfd5547dbf5`. Opt-in standalone config, staging and mobile/download QA scripts only; original baseline unchanged. Next 16.5.1/Windows x64/Node 26.14.0 build PASS (51/51 static pages), materialized internal PG trace link, staged public/static. Portable 2,617 files / 27,862,019 bytes, no links or env files. Actual native transitive Sharp binary traced; Node supplied externally. PG resolution checked, PG runtime connection NOT_RUN.
- Initial runtime package acquired 232 Next route-cache files. Mandatory external designated-data junction for immutable layout, no changed Next cache handler or storage semantics. Final full/rich/smoke runtimes all identical package manifests before/after, 232/17/10 cache files under designated data dirs. Actual 4/4 starts and graceful Ctrl+C shutdowns (Next cleanup complete, expected 130, closed ports/no writer locks), persisted data unchanged on restart.
- Checks: `npm test` 1611/1611, syntax 859/859, TypeScript PASS, build PASS; full Playwright 261/261, rich 7/7, focused smoke 7/7 PASS, zero errors. 18/102 synthetic standard/rich seeds. Actual CSV/XLSX against exact snapshot, 19-column PDF rendered, fonts/390px mobile, auth/403 verified. Frozen Classic 37/37 identical. Browser fingerprint matches tested worktree; two new QA scripts LF normalized at commit, proof document records exact provenance.
- Evidence `D:/AI/Sandbox/cp100f-evidence/relocated/`, `D:/AI/Sandbox/cp100f-build.log`, original cache diff and retry evidence; link-free clean package `D:/AI/Sandbox/cp100f-portable-clean/`. See `docs/CP100F_STANDALONE_PROOF.md` for startup/stop, dependency inventory, data isolation, test counts and reproduction.
- GO engineering loopback synthetic evaluation with external data/cache. NO-GO production installer/service/ACL/DPAPI/signing/clean VM, PostgreSQL TLS policy, upgrade/rollback/UAT/CP92 pending. No main/baseline merge, production/commercial HOLD, no installer.

## CP100D — disposable PostgreSQL 19 (52/52) + backup/restore + full-stack & 10k scale QA (development HOLD)

- Branch `work/cp95-cp99`; base `f873d50ea5d7bb1aac544e1d7339cad412eb6aed` (`0.99.139-ui.22`, win32, Node `v26.14.0`, PostgreSQL `19.0`, Chromium `1259`).
- Source fix (`scripts/release-gate99.mjs`): updated `TARGET.pg` from `51` to `52` to match the 52 tests in `tests/postgres.integration.mjs` (52nd test added in CP97D). Verified `tests/release99.test.mjs` + `tests/beta-release117.test.mjs` **17/17 PASS**, `qa:syntax` **857/857 PASS**.
- CP100D-A (`npm.cmd run qa:pg`, isolated temporary PG 19.0 loopback cluster): **PASS** across all 9 stages — isolated DB create, migrations `0001..0025` & backfill, `52/52` PG integration (`0` fail/cancel/skip), populated migration replay with matching permission snapshot (`{"policies":2,"history":3,"sha256":"b97ccdff..."}`), restore DB create + migration, logical backup/restore + overwrite refusal (`PASS`), both disposable DBs dropped.
- CP100D-B (`npm.cmd run qa:pg:app`, same `VALORA_QA_RUN_ID=487438e04f27582c910d0fc570c3f258`): **PASS** across all 9 stages — full-stack PostgreSQL runner (`1611/1611` unit, `next build`, `tsc`, `261/261` Playwright, `7/7` rich browser, standard & rich canonical/projection integrity) + 10,000 synthetic drafts & 120 completed mixed workload (`total: 10120`, `seed_ms: 2242.33`, native page p50 `87.51ms`/p95 `115.54ms`, mixed native p50 `32.06ms`/p95 `38.78ms`, HTTP loopback reads p50 `9.86–11.64ms`, `scope: PASS`, `integrity: PASS`; not production SLA), all 3 disposable DBs dropped.
- `npm.cmd run qa:release`: **`AUTOMATED_QA_PASS`** (`total: 1931`, `source_fingerprint: 8afa0cee5156179746e8318f461683e3814558151eb57c80a00b70a89cda2cb9`, `formal_uat: NOT_RUN`, `release_accepted: false`).
- Cleanup: verified only `postgres` DB remained, stopped PG19 daemon, removed disposable cluster dir (`CLUSTER_REMOVED=True`), moved sanitized evidence outside Git to `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp100d-evidence\`.
- Remaining: Windows installer `NOT_AVAILABLE`, 188 manual / 218 formal UAT `NOT_RUN`, CP92 policy-blocked. Production/Commercial HOLD; no main merge.

## CP100C — cross-platform line-ending integrity & full 268-case browser revalidation (development HOLD)

- Branch `work/cp95-cp99`; base & tested SHA `d880885ef4970c7a5c1acbd7e66f88e181f5eb41` (baseline CI `52060506008` SUCCESS, PG batch gate `52060505979` SUCCESS). Version `0.99.139-ui.22`, win32, Node `v26.14.0`, Chromium `1259`.
- Added minimal `.gitattributes`: `* text=auto eol=lf`, `*.cmd`/`*.ps1 text eol=lf`, `-text` on existing mixed/CRLF blobs (`app/editions/purity.css`, `next-env.d.ts`, `tsconfig.json`, `docs/*.csv`), binary rules for assets. Re-checked out 1,621 LF files. No source rewrite, no frozen-hash edits.
- Verified on Windows: `EOL_MISMATCH_COUNT=0` across repository; `git check-attr` verified on representative text, script, mixed, and binary paths; **37/37** frozen Classic hashes match; `theme-consolidation` + `theme-isolation` **10/10 PASS**; `copyQaCandidate()` isolated copy match `true`.
- Candidate fingerprint: `067e90c827a4dc031f09d5c7f72fdefd16642d103ef760d676855903b2b9fb16` (`1030` files). Only `scripts/qa-browser.mjs` (CP100B `DEV9946` fix) changed inside `CANDIDATE_PATHS` since CP99 (`8fbd60a43e9d27d89e80fddbb4f0e50c1e6ae67d0e7a740d63daed2a67adc72f`). No new candidate ZIP packaged.
- Full local gates: unit/HTTP **1611/1611 PASS** (0 fail/cancel/skip), `qa:syntax` **857/857 PASS**, `tsc --noEmit` PASS, `next build` PASS, Playwright `qa-browser.mjs` **261/261 PASS** (unique, 0 errors, post-`DEV9946` fix), `qa-rich-browser.mjs` **7/7 PASS** (0 errors). Total browser **268/268 PASS**.
- Evidence: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp100c-evidence\`.
- Remaining: local PG 51/backup/scale BLOCKED (no admin env URL), Windows installer `NOT_AVAILABLE`, 188 manual / 218 formal UAT `NOT_RUN`, CP92 policy-blocked. Production/Commercial HOLD; no main merge.

## CP100B — local Windows runtime readiness & evidence preparation (development HOLD)

- Branch `work/cp95-cp99`; tested source `afda374b465fb37db634b656d75a46c191b5d5e9` (version `0.99.139-ui.22`, win32, Node `v26.14.0`, npm `11.21.3`, Playwright `chromium-1259`).
- Executed local gates on disposable synthetic datasets: `npm ls --depth=0` PASS; `qa:syntax` 857/857 PASS; `tsc --noEmit` PASS; `next build` PASS; isolated `/api/v1/health` PASS; `benchmark.mjs` PASS (5000 tx, p50 `0.302ms`, p95 `1.088ms`); `validate-rich-seed.mjs` PASS (102 tx, debit=credit `462798500`); `qa-security-json9991.mjs` 12/12 PASS (cleanup PASS); `qa-rich-browser.mjs` 7/7 PASS (0 errors).
- `qa-browser.mjs` initial run: **260/261 PASS** (0 errors). Sole failure `DEV9946` timed out clicking `Sembunyikan katalog` at `375x812` because CP98 intentionally auto-collapses the catalog at `<=767px` (`app/components/operations.jsx`). Fixed stale test assertion in `scripts/qa-browser.mjs` (assert auto-collapse, reopen, manual hide, reopen) without weakening checks; live `DEV9946` retest PASS, `qa:syntax` 857/857 PASS.
- Unit/HTTP regression: **1609/1611 PASS**, 2 fail (`tests/theme-consolidation.test.mjs`, `tests/theme-isolation.test.mjs`), 0 skipped/cancelled. Proven Windows CRLF checkout defect: untouched `app/classic/beta-feedback.jsx` git LF blob matches expected SHA256 `f300fff6...` exactly; repo lacks `.gitattributes` and `core.autocrlf=true`. Same cause shifts Windows `candidateFingerprint()` digest (`2a11f62b...`) vs Linux CI (`8fbd60a4...`).
- PostgreSQL 51/migration/backup/restore/scale: **BLOCKED locally** (PG 19 installed, `VALORA_PG_QA_ADMIN_URL` / `DATABASE_URL` not set). Windows installer pipeline: **NOT_AVAILABLE** (only source ZIP packager `.github/scripts/package-cp99e.mjs` and `.cmd`/`.ps1` launchers). 188 manual acceptance & 218 formal UAT: **NOT_RUN**. CP92 policy-blocked. Production/Commercial HOLD; no main merge.
- Sanitized evidence outside Git: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp100b-evidence\` (`CP100B_SUMMARY.json`, `unit-tests.log`, `build.log`, `benchmark.log`, `browser-std/`, `browser-rich/`, `security-json/`).
- Next: verify `[batch-gate]` CI for `scripts/qa-browser.mjs`, then scoped CP100C (`.gitattributes` LF policy for Windows hash parity) and local disposable PG 51/backup/scale when admin env is provided.

# CP99F — engineering packaging handoff

Muse packaging source 035b201652a16d1f1367b1cd452da7bf1e5d97ff, run 51986458055 SUCCESS independently checked in CI logs. Artifact 17927530294 (30-day retention). Candidate 1030 files / 8039934 bytes; fingerprint 8fbd60a43e9d27d89e80fddbb4f0e50c1e6ae67d0e7a740d63daed2a67adc72f; ZIP 2386951 bytes SHA256 834938953666d2377065cafd2906fd0d955c43f3bb0d01f4c71491ccb13486df. Independent download/hash NOT_RUN. Instant provenance hardening a932cdd9da659c34b5cd8ee182b26dc16a2f7e3e pins source digest; packaging rerun pending verification. No application source changes. Windows installer and formal UAT NOT_RUN; CP92 policy-blocked; Commercial/Production HOLD.

CP100 next: audit release blockers and existing operator evidence, prioritize verified policy-independent remediation. Do not claim production authorization or invent financial policy.

## CP99 — verified engineering candidate

Tested source `2e6717c0bbb5eb65353b5596463ffb263f007b82`: baseline 51980131091 SUCCESS (1611/1611 regression, build PASS); PostgreSQL 51980130998 SUCCESS (RBAC74, BANK84, CP89–91). Candidate path hardening and exact unit target 1611 verified. CP98B final gate 1610/1610 at c540986, browser 36/36 reported by Codex. Git tree inventory: 1030 allowlisted blobs, 8039934 bytes; this is not the runtime SHA256 fingerprint. Full release evidence gate, actual candidate copy, Windows installer and formal UAT NOT_RUN. CP92 policy-blocked; Production/Commercial HOLD. Next: isolated candidate copy and packaging evidence, no release approval.

## CP98B — report-origin navigation recovery (development HOLD)

- Base `2fbd1737a33e6b6095dfd9dd32db164036356935`; tested implementation `fc429d8a64b01bfce1d26bff9cbfddebc4ebdc3e`. Synchronized baseline reproduced correct report URL after Back with empty search and no active preview/group; source remount lacked report origin state. Earlier CP98 locator timeout was synchronization-sensitive.
- Runtime `app/components/operations.jsx`, `app/components/valora.jsx`, `src/report-return-cp98b.mjs`, `src/native-router9966.mjs`, `src/workspace-history9920.mjs`: scoped, bounded controller-local history entry criteria/fingerprint/group identity; opaque per-entry fallback identity; guarded explicit return and native Back/Forward. Fresh preview/group compared to origin, stale requires new preview, denied drops criteria/result, refresh/direct URL fails closed. No cached report rows in history, no sensitive query/history storage, no financial/RBAC/snapshot changes; frozen Classic/static demo unchanged.
- New unit tests `tests/cp98b-report-origin.test.mjs` (9); `scripts/qa-cp98b-report-origin.mjs` actual Chromium six edition/viewport combinations 36/36 PASS, zero page errors. Verified page-two filtered group, repeat history traversal/explicit visible return, weekly recap, direct URL/refresh, actual stale synthetic label and real server branch denial via transport test. Legacy fallback unit-tested; non-Chromium NOT_RUN. Targeted navigation/report/theme 87/87 PASS, syntax 856/856, TypeScript PASS, overlay 2/2 after update. Full batch regression/build/smoke/PG16 pending; local PG NOT_RUN.
- Evidence `D:/AI/Sandbox/cp98b-browser-verified/`, `D:/AI/Sandbox/cp98b-browser-verified.log`, `cp98b-baseline.log`, `cp98b-targeted-final.tap`, `cp98b-syntax-final.log`, `cp98b-tsc-final.log`. CP98B fixes report-origin Back blocker for tested routes; parity overlay support 19-144/145, 20-148/151/154/155; formal UAT NOT_RUN and exact SINTA layout remains open. CP92 policy-blocked, Production/Commercial HOLD; next verify batch CI.

## CP97G + CP98 — report browser parity and UX (development HOLD)

- Base `62c97ea82e62a859739b367f1752ef877b83f5ab`; tested implementation `869dc5b4aa6a96ace96f045f5be8c0a723249118`. CP97F verified 1601/1601, baseline 51972057638/PG 51972057601 SUCCESS. New batch CI pending.
- Initial Classic browser run confirmed missing CONSOLIDATED name search due frozen workspace routing. Active Classic now mounts the shared report workspace with report-only Classic feature fallback retaining original vertical layout/controls. Purity/Aura remain independent. Mobile catalog collapses after selection at <=767px, can reopen. Runtime `app/components/valora.jsx`, `app/components/editions/feature-page.jsx`, `app/components/operations.jsx`. Frozen Classic and static demo untouched. Regression `tests/v20-classic-entrypoints.test.mjs` deliberately updates migrated binding and preserves remaining assertions; browser runner `scripts/qa-cp98-reports.mjs`.
- Actual Playwright Chromium synthetic rich JSON: Classic/Purity/Aura 1366x900 and 390x844 each 10/10, 60/60 total; 18/18 extra role/state checks, zero page errors. 18 XLSX parsed against exact snapshot, 18 one-page PDFs rendered/visually inspected, 12 PDFs have 19 columns. Daily/weekly/monthly and missing recorded USD, group/detail, stale/scope, loading/invalid/empty, renamed master and foreign-tenant zero search verified. Browser Back restoration BLOCKED (15s locator timeout), detail offers journal return; separate report navigation origin/filter contract needed. Exact manual layout, formal UAT NOT_RUN. CP97 overlay updated support only, historical fixture unchanged.
- Targeted 56/56, syntax 853/853, TypeScript PASS; updated overlay 2/2. Raw evidence `D:/AI/Sandbox/cp98-evidence-complete/`, `D:/AI/Sandbox/cp98-evidence-extras-final/`, `D:/AI/Sandbox/cp98-targeted.tap`, `cp98-syntax-final.log`, `cp98-tsc.log`, `cp98-complete.log`, `cp98-extras-final.log`. Turbopack local junction issue recovered with webpack. Local PG NOT_RUN in this checkpoint; full CI batch pending. No financial changes or CP92 implementation. Production/Commercial HOLD; next verify CI and scope report-origin return.

## CP97F — Verified automated gate

CP97F verified source be14b01e0642f4a47ccb7c19830881a48f0d94ba: baseline 51972057638 SUCCESS (1601/1601 regression, build PASS); PostgreSQL 51972057601 SUCCESS. Searched CONSOLIDATED drilldown alone projects historical customer_label; client verifies name/receipt match. Existing SQL/domain equivalence regression passes. No formal UAT, browser QA or full recap parity claim. CP92 blocked; Production/Commercial HOLD.

## CP97E — Consolidated LINES historical customer snapshot (Instant)
Base CP97D `2508c43e3c325a2828d132c93e1fd75f06111042`; independently checked CI baseline `51968848320` SUCCESS (1598/1598 regression, build PASS) and PG `51968848324` SUCCESS (3/3 jobs). Source `src/report-detail.mjs`: append `Nasabah (snapshot)` only in analytical CONSOLIDATED LINES (ALL unchanged) using stored `transaction.customer_label`, not mutable customer master. Test `tests/cp97d-consolidated-search.test.mjs` checks row/column alignment, filtered historical display, aggregation unchanged, snapshot hash changes on altered source and safe XLSX literal export. CP97E targeted/local/browser/Windows not run in Instant; [batch-gate] CI requested by final docs commit. Existing snapshot contents remain immutable; historical SINTA acceptance `PARTIAL` and formal UAT `NOT_RUN` unchanged. CP92 policy blocked, no Classic frozen edits, no accounting change or main merge. Production/Commercial HOLD.

## CP97D consolidated report search parity (development HOLD)

- Base `7b67949ad597550181ac43269fd421dff8b550a7`; tested implementation `7af53a082445a0569fc253fd8415c3c45832059b` on disposable checkout of `work/cp95-cp99`.
- Search enabled for analytic CONSOLIDATED aggregate/LINES via shared historical customer/receipt matcher, client preflight and UI. Scoped SQL projection used for searched native previews to retain JS Unicode normalization and exact hash consistency. Consolidated XLSX sheet name corrected. Existing ALL, financial totals, authorization, snapshots and frozen Classic preserved.
- Changed runtime: `src/report15.mjs`, `src/report-preflight997.mjs`, `src/sql-report71.mjs`, `src/xlsx-export.mjs`, `app/components/operations.jsx`. Tests: `tests/cp97d-consolidated-search.test.mjs`, `tests/postgres.integration.mjs`. Evidence overlay supports 19-144 and 19-146 only; fixture and formal UAT unchanged.
- Local targeted report/export/theme 32/32, syntax 852/852, TypeScript PASS. Actual PostgreSQL 19 isolated migration and focused CP97D 1/1 PASS including persistence integrity, cluster stopped. Evidence `D:/AI/Sandbox/cp97d-targeted.tap`, `cp97d-syntax.log`, `cp97d-tsc.log`, `cp97d-pg.tap`, `cp97d-migrate.log` (same directory). Batch CI full regression/build/smoke and PG16 pending; browser/manual NOT_RUN.
- Remaining gaps from 18-140–20-155: exact SINTA columns/layout, LINES name column, detailed panel acceptance. Frozen Classic source retains search/sheet limitation; active editions use shared UI. CP92 policy-blocked; Production/Commercial HOLD. Next verify batch-gate CI, then select next bounded non-policy task.

## CP96B import/export security & integrity (development hold)

- Branch `work/cp95-cp99`; base `2a1db6a56d41f4295b090415c60f4dcae8b0e173` (CI baseline `51943432819` PASS, PostgreSQL `51943432791` PASS).
- Defect found & fixed: `src/import-read995.mjs` enforced 1 MB limit on `.xlsx` (via `validateXlsx95`) but not on `.csv` before `arrayBuffer()`/`parseCSV`. Added `MAX_CSV_BYTES` (1 MB) and non-empty check before and after `arrayBuffer()`, preserving existing mocks without `.size`.
- Added `tests/cp96b-import-security.test.mjs` (7 tests): CSV BOM/CRLF/LF/CR/quotes/Unicode/empty rows/malformed quotes/headers/extra cols/unsafe ints/bad cell types, oversized/empty CSV rejection, `VALORA-Import-Example.xlsx` via `validateXlsx95` + `read-excel-file/node` v9.3.25 `readSheet`, zip bomb/path traversal/duplicate/encrypted ZIP rejection, `guardImportRows95`, RBAC (Teller only), `SYNTHETIC_ONLY`, draft-only commit (cash/stock/invoice counter/ledger unchanged), duplicate `external_code` across previewed batches, retry, stale version, and cross-teller isolation.
- Browser QA (Playwright Chromium, disposable synthetic JSON sandbox): Classic, Purity, and Aura desktop (`1366x900`) and mobile (`390x844`) all verified template CSV contents (BOM + headers), empty validation, corrupt XLSX rejection, mixed CSV preview/commit, per-group retry, real XLSX upload via `read-excel-file/browser` v9.3.25, duplicate blocking, and `0` horizontal overflow. Confirmed all 6 imported transactions in state are `workflow: DRAFT`, `scenario: REVIEW`, with no `invoice_no`. Verified Manager `SUMMARY` exported CSV and XLSX round-trip match (`2` rows, `10` cols, BOM present).
- Local checks: targeted 21/21 PASS (`cp96b-import-security`, `cp96-csv-safety`, `cp96-xlsx-literal`, `import-read995`); `npm.cmd run qa:syntax` 850/850 PASS; `npx.cmd tsc --noEmit` PASS. Consolidated regression, build, and disposable PostgreSQL gate run via `[batch-gate]` CI (local PG credentials not configured).
- Frozen Classic files untouched. CP92 remains policy-blocked. Production/Commercial HOLD; no main merge.
- Evidence: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp96b-evidence\`.
- Next: verify `[batch-gate]` CI runs on `work/cp95-cp99`, then start CP97.

## CP95B report visual QA & remediation (development hold)

- Branch `work/cp95-cp99`; base `264242febc9f1e2530ab29c5989959ce68c619fe` (CI baseline `51937200019` PASS, PostgreSQL batch gate `51937200038` PASS).
- Audited all 14 analytical reports (`ALL`, `CONSOLIDATED`, `SUMMARY`, `UKA_STOCK`, `RATES`, `PAYMENT`, `DENOMINATION`, `THRESHOLD`, `TKT`, `TKM`, `UNDERLYING`, `SIPESAT`, `LKU`, `GOAML`) across Classic, Purity, and Aura (42 desktop combinations, `0` page errors, `48` exports) on a disposable rich synthetic JSON sandbox (`102` transactions across 14 chronological days + today).
- Rendered actual PDF pages via Chromium `--headless=new` (`edge-usd-week-SUMMARY-purity.pdf`, `edge-long-empty-ALL-purity.pdf`, `edge-lines-CONSOLIDATED-purity.pdf`, `mgr-ALL-purity.pdf`, `mgr-PAYMENT-purity.pdf`, `mgr-RATES-purity.pdf`, `comp-TKM-purity.pdf`) and inspected 21 exported PDFs + 6 stress-test PDFs programmatically (`0` clipping, overlap, or pagination issues). Verified CP95A `Ekuivalen USD internal: Referensi tercatat saat transaksi`, `Tampilan: Analitik`, and `Rincian konsolidasi: Per pecahan` on-screen, in PDFs (all editions), and in Purity/Aura printable HTML.
- Defects found and fixed: `.pu-report-card19` (`16px` 3rd grid track) clipped/overflowed `.v20-report-category` on desktop and mobile; `.au-report-card19` (`36px`/`34px` 3rd grid track) overflowed on `390px` mobile. Updated `public/valora-edition-purity.css`, `public/valora-bundle-purity.css`, `public/valora-edition-aura.css`, and `public/valora-bundle-aura.css` to `auto` with right-aligned wrapped category labels. Added `tests/cp95b-report-card-layout.test.mjs`. Re-verified live in Chromium (`0` card overflows, `390/390` mobile, `1366/1366` desktop).
- Frozen Classic untouched: `app/classic/operations.jsx` printable HTML omits `Tampilan`, `Rincian konsolidasi`, and `Ekuivalen USD internal` (on-screen and PDF include them). Classic snapshot save lacks `reportSaveReceipt`. CP92 remains policy-blocked. No financial/RBAC/migration changes.
- Checks: targeted tests 48/49 PASS (only failure: Windows CRLF byte-hash mismatch on untouched `app/classic/beta-feedback.jsx`; LF verified on Linux CI); `npm.cmd run qa:syntax` 847/847 PASS; `npx.cmd tsc --noEmit` PASS.
- Evidence: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp95b-evidence\` (`qa-results.json`, `pdf-analysis.json`, `mobile-results.json`, `shots/*.png`, `exports/*`).
- Next: verify `[batch-gate]` CI runs on `work/cp95-cp99`, then continue CP96–99. Production HOLD; no main merge.

## CP93–94 automated gate — PASS

Tested source a59dfb9b622bbf23e1ac420275fa67e1839e1b93. Baseline run 51933491403: 1572/1572 regression, 18/18 targeted, build job PASS. PostgreSQL run 51933491428: RBAC74 job PASS, BANK84 11/11, CP91 combined 11/11 including populated migration replay; migration and cleanup PASS. CP93 rejects missing version/snapshot, stale state, self approval and repeated approval; independent current approval remains APPROVED_PENDING_POLICY, with no financial mutation. Legacy incomplete requests may be rejected. Historical SQL remains unchanged; exact legacy whitelist normalization is validated during replay.

CP92 remains policy-blocked; no stock maker/checker expansion or correction execution. Browser/manual/Windows QA deferred; production HOLD. CP94 automated gate complete for implemented scope, not commercial acceptance. CP95A remains separate; integration requires explicit branch reconciliation and regression gate. No main merge.

## CP91 migration recovery — automated gate PASS

- Tested SHA: 21b65e81fbd5df125a130b83dff26789f2256f68. Baseline run 51931521330: regression 1570/1570, targeted 18/18, build/typecheck/HTTP smoke PASS. PostgreSQL run 51931521296: CP74 19/19, BANK84 11/11, CP91 combined 10/10; migration, cleanup and source integrity PASS.
- Root cause: CP91 canonical collection missing from replay SQL whitelist. scripts/migration-plan9999.mjs upgrades only the exact CP90 whitelist before strict validation; historical SQL unchanged. Regression covers idempotent transformation and tampered/missing/duplicate collections.
- Remaining: actual SQL migration rerun against populated CP91 database not explicitly verified; browser/manual/Windows QA deferred. CP92 authorization policy blocked; CP93 partial; CP94 acceptance pending. Production HOLD, no main merge. CP95A separate candidate, not merged.

## CP91 integration candidate (development HOLD)

- Branch work/cp90-cp94; verified base bba28b20c6e6a3fe8290a8a4eaded33601cbe5ca; tested source 3e7c54e8bf658d0c13dbb6e5126f469ada7457c3. Disposable worktree, RTK 1.4.0 and mixed Context Planner verified.
- Staged cash HTTP directory, stage and decision preview/commit use existing Manager/Admin cash Editor policy in opt-in rehearsal. Canonical identity, required session binding, distinct maker/checker, active branch/location, policy revision and session-bound snapshot, fresh password and unused TOTP, atomic writer lock, command receipt and recovery are enforced. Stage and decision evidence persist with existing simulation ledger; Super Admin ineligible. Legacy routes retain existing ceilings. Shared CashRequestPanel is wired in Classic, Purity and Aura. Static demo and frozen theme files unchanged.
- Source: src/cash-request-v20.mjs, src/api.mjs, src/finance.mjs, src/permission-route-extension-v20.mjs, src/permission-role-boundaries-v20.mjs, src/client-interaction996.mjs, app/components/editions/cash-request-panel.jsx, app/components/valora.jsx. Tests: tests/cp91-cash-http.test.mjs, tests/mutation-recovery9930.test.mjs. CI: scripts/qa-pg-cases89.mjs, scripts/qa-pg-cp89.mjs, .github/workflows/valora-baseline.yml. Combined PostgreSQL runner expects 10 cases including direct HTTP MFA, persistence and replay plus existing concurrent approval.
- Targeted command: node --test --test-reporter=tap tests/cp91-cash-http.test.mjs tests/cp91-cash-request.test.mjs tests/archive27.test.mjs tests/cp82-rbac-boundaries.test.mjs tests/mutation-recovery9930.test.mjs tests/command-reconciliation9932.test.mjs tests/v20-permission-runtime40.test.mjs tests/v20-permission-workspace47.test.mjs tests/v20-permission-coverage74.test.mjs tests/mfa-ui9986.test.mjs tests/theme-isolation.test.mjs. 68/68 PASS; zero failed/skipped/cancelled. Evidence D:/AI/Sandbox/valora-cp91-final-targeted.tap. Syntax checks on six changed runtime/PG scripts and diff check PASS. Frozen theme hash test used LF in disposable worktree. No dependency install.
- Consolidated regression/build/typecheck/smoke and PostgreSQL pending batch CI; browser/manual/Windows runtime not run. Enrolled TOTP and current cash Editor policy are required for staged commits. CP92 staged stock remains blocked, CP93 prior guards preserved, final posting and partial/mixed settlement policy-blocked. Next: verify CI results and browser/manual QA before any acceptance. No CP95/main merge/release.

## CP91-94 partial candidate (development HOLD)

- Base c2fbea43af5a78f1490c8b75576e8ad138500b7e; tested source 43a4b10c90cdafe56511d36f0d5a9113c3a35a61.
- CP91 internal checker binding, active scope, backup evidence; CP93 existing correction snapshot validation. CP94 combined PG runner adds concurrent approval case, 9 expected. No new HTTP or permissions.
- Targeted tests cp91-cash-request, archive27, cp82-rbac-boundaries, theme-isolation 21/21 PASS after correcting disposable checkout CRLF. Both PG scripts syntax and diff check PASS. PG, full CI, build, typecheck, smoke not run locally.
- CP91 HTTP/UI, CP92 and remaining CP93 blocked pending explicit maker/checker and reauthentication authorization contract for staged cash/stock and approved correction boundaries. Production HOLD.

## CP86–89 complete — Super Admin scoped master data, stock transfer receipt, review reject, and PostgreSQL QA (development hold)

- Base: `8fe441d` (CP85 inventory) on `work/cp85-cp89`. Preserves CP84 evidence (`docs/checkpoint-v20-84-evidence/`, `scripts/qa-pg-bank84.mjs`), CP74 runners, static demo, Classic/Purity/Aura editions, existing migrations, and production security boundaries.
- **CP86 (Master data)**: Added scoped synthetic customer registration for Super Admin via `GET permissions/admin/customer-register`, `POST permissions/admin/customer-register-preview`, and `POST permissions/admin/customer-register`. Enforces explicit active tenant-owned branch selection, unique server-generated `CIF-DEMO-*`, nonmutating preview, current policy revision, state-bound snapshot and replay protection, fresh password + unused MFA, and canonical `CUSTOMER_REGISTERED` actor audit. Preserves cash, stock, transactions, and ledger. Integrated into `GovernanceCustomerPanel` across Classic, Purity, and Aura.
- **CP87 (Cash and inventory)**: Audited cash movement, stock adjustment, and stock transfer contracts in [CP87 audit](docs/checkpoint-v20-87-cash-inventory-audit.md). Cash movement (`POST cash/movements`), stock adjustment (`POST stock/:id/adjust`, `POST stock/adjust/bulk`), and unilateral stock transfer dispatch (`POST stock/transfers`) remain **blocked** for Super Admin because they lack a pre-mutation maker-checker or independent approval gate. Implemented narrowly scoped independent stock transfer receipt (`GET permissions/admin/stock-transfers`, `POST permissions/admin/stock-transfer-preview`, `PUT permissions/admin/stock-transfer-receive`) reusing shared `applyStockTransferReceive` with strict `maker !== receiver` independence, verified dispatch event, active branch/location/rate checks, `inventoryChain` `CHAIN_MATCH`, fresh MFA, and snapshot/replay protection; cash, ledger, transactions, and source stock remain unchanged. Integrated into `GovernanceBalancePanel` across Classic, Purity, and Aura.
- **CP88 (Transaction workflows)**: Audited remaining Super Admin transaction gaps in [CP88 audit](docs/checkpoint-v20-88-transaction-audit.md). Extended independent transaction review with `REJECT` via `POST permissions/admin/review-reject-preview` and `PUT permissions/admin/review-reject` (keeping CP68 `APPROVE` routes intact), reusing shared `applyReviewDecision` with nonmutating BNS reservation-release preview (`stock_releases`), `inventoryChain` `CHAIN_MATCH`, fresh MFA, and canonical `REVIEW_DECISION` audit. Cash, ledger, and physical stock remain unchanged. Integrated into `GovernanceReviewPanel` across Classic, Purity, and Aura. No new accounting formulas, final posting rules, or real bank integration.
- **CP89 (Quality gate)**:
  - Targeted tests: 37/37 PASS (`tests/cp86-governance-customer-register.test.mjs`, `tests/cp87-governance-stock-transfer.test.mjs`, `tests/cp88-governance-review-reject.test.mjs`, plus CP66/67/68 and `theme-isolation.test.mjs`).
  - PostgreSQL 16 persistence verification (`npm run qa:pg:cp89`, Node v22.23.5): **8/8 PASS** (fresh migration, independent `PgStore` readback, `readback.integrity()` PASS, source integrity PASS, database cleanup PASS). Covers CP86–88 persistence, tenant/branch/location isolation, stale revision/version/hash, snapshot and MFA replay, maker-checker independence, and legacy role ceiling preservation. Evidence: [sanitized CP89 PostgreSQL summary](docs/checkpoint-v20-89-evidence/postgres-cp89-summary.json).
  - Consolidated full regression: **1,555/1,555 PASS** across 292 test files in one run (0 failed, 0 skipped, 0 cancelled).
  - Syntax / TypeScript / Production build: `npm run qa:syntax` 840/840 PASS, `npx tsc --noEmit` PASS, `npm run build` (Next.js 16.5.1) PASS (51/51 static pages + dynamic routes).
- **Remaining gaps & blockers**: Unilateral Super Admin cash movement, stock adjustment, and stock transfer dispatch remain blocked pending dual-control design; multi-line/multi-leg/partial/mixed settlement, TKM/representative/import review, final journal posting (`PENDING_POLICY` / HPP / COA), real bank integration, browser E2E across all three editions, manual QA, and Windows packaging remain deferred.

Reproduce with Node 22.9+ and a disposable local PostgreSQL 16 service:

```sh
npm ci
node --test tests/cp86-governance-customer-register.test.mjs \
  tests/cp87-governance-stock-transfer.test.mjs \
  tests/cp88-governance-review-reject.test.mjs \
  tests/v20-governance-customers66.test.mjs \
  tests/v20-governance-balances67.test.mjs \
  tests/v20-governance-review68.test.mjs \
  tests/theme-isolation.test.mjs
VALORA_PG_QA_CONFIRM=CREATE_DISPOSABLE_LOCAL_DATABASE \
  VALORA_PG_QA_ADMIN_URL='postgresql://postgres:<local-password>@127.0.0.1:5432/postgres' \
  npm run qa:pg:cp89
npm run qa:syntax && npx tsc --noEmit && npm run build
node --test --test-reporter=tap --test-concurrency=8 tests/*.test.mjs
```

## CP82–84 complete — BANK rehearsal and Dynamic RBAC

- Tested source commit `8414bd22cd640225d26faf7734ab1d4ec6fc7f13` on `work/cp80-cp84`, based on `d0032ed5a323784b77f7064d6847cb72e3949d50`. CP74's two runner files match the baseline byte for byte. Its verified 19/19 is historical evidence from CI run 51775025255.
- CP84 BANK runner on PostgreSQL 16 and Node 24.22.3 passed 11/11. Fresh migration, independent readback, source integrity and database cleanup passed. BNS/BNB each verify exact `BANK_CLEARING`, unchanged cash, physical handover, Manager acknowledgment, shift close and release. Negative cases cover invalid settlement and clearing evidence, stale context, MFA and domain replay, unauthorized approval, and tenant/branch/loket isolation. Journal remains `PENDING_POLICY`. See [sanitized PostgreSQL evidence](docs/checkpoint-v20-84-evidence/postgres-bank-summary.json).
- [RBAC audit](docs/checkpoint-v20-84-rbac-audit.md) aligns the rehearsal client and server with the domain's Manager/Admin ceiling for cash movement and stock adjustment and transfer commands. Classic uses the same Manager-only acknowledgment panel as Purity and Aura.
- Targeted 46/46 passed. Consolidated regression passed 1,540/1,540 across 289 files in one run, with zero failures, skips or cancellations. The branch baseline workflow handles the post-push build, typecheck and startup smoke.
- Remaining gaps include indirect endpoint and per-record permission coverage across all roles, remaining legacy Viewer controls, and browser verification of all three editions. Manual QA and Windows packaging are deferred. Production RBAC, final posting and real bank integration remain outside this rehearsal.

Reproduce from the tested commit with Node 22.9+ and a disposable local PostgreSQL 16 service.

```sh
npm ci
node --test tests/cp82-rbac-boundaries.test.mjs tests/theme-isolation.test.mjs \
  tests/v20-bank-rehearsal75.test.mjs tests/v20-permission-coverage74.test.mjs \
  tests/v20-permission-runtime40.test.mjs tests/v20-governance-settlement71.test.mjs \
  tests/v20-operational-reconciliation72.test.mjs tests/v20-permission-governance45.test.mjs
VALORA_PG_QA_CONFIRM=CREATE_DISPOSABLE_LOCAL_DATABASE \
  VALORA_PG_QA_ADMIN_URL='postgresql://postgres:<local-password>@127.0.0.1:5432/postgres' \
  npm run qa:pg:bank84
node --test --test-reporter=tap --test-concurrency=8 tests/*.test.mjs
```

## CP80 complete / CP82 targeted QA verified

- Baseline CI #15 (51783033594), commit 3dee011228b8b6196fd32461c49ae709eff3f2dc: dependency install, 3 targeted RBAC tests, production build, root HTTP startup smoke, TypeScript all PASS. Full regression skipped intentionally.
- CP82 initial audit: docs/checkpoint-v20-82-rbac-audit.md. Targeted tests: tests/cp82-rbac-boundaries.test.mjs. No production authorization changes.
- Next: separate disposable PostgreSQL BANK lifecycle rehearsal for BNS/BNB using existing CP74 harness and CP75 domain tests as references. Preserve original 19-case runner. Verify no cash movement, exact clearing, independent Manager acknowledgment and shift close. Browser, Windows and full regression pending.

## CP81 verified PostgreSQL baseline — 2026-12-25

- Candidate commit `3cc6850fa1cc604e69ac35e91df1066eea056f89`: baseline CI #10 PASS (51775025138), PostgreSQL rehearsal #7 PASS (51775025255), 19/19 historical CP74 scenarios on current source. Migration and cleanup passed in prior diagnostic runs; current workflow succeeded.
- Runner fixes: expected 19 cases, initialize synthetic auth fixtures before assertions, sanitized assertion location. No production business logic changes.
- Candidate fingerprint: 1005 files, SHA256 `5b0cfca22ac3e6efbd326a9323338141344e40b2c5e653241850aeb83192563e`.
- Remaining: production HTTP smoke, CP75–79 BANK-specific PostgreSQL coverage, generalized RBAC audit, browser and Windows QA, full regression gate. Do not treat historical runner pass as complete release acceptance. Manual QA deferred.

# CP80–81 — GitHub engineering and runtime gates (IN PROGRESS)

Dedicated branch work/cp80-cp84 from CP79. AGENTS.md now mandates impact-based QA, concise logs and full regression gates. Baseline CI uses Node 22, npm cache, production build and typecheck; optional full regression. PostgreSQL workflow prepares a disposable PostgreSQL 16 service and existing CP74 RBAC runner, with sanitized summary artifact. No application or financial logic changed. CP79 historical results are not fresh CI evidence. Build run 51771064994 triggered; final result not yet recorded. PostgreSQL workflow prepared, NOT RUN; manual dispatch requires workflow availability on default branch or equivalent authorized trigger. CP74 runner is historical scope, not CP79 BANK-specific runtime coverage; case-count contract requires verification. Smoke, browser, Windows and manual QA remain NOT RUN. No production authorization. Next: inspect CI results, fix actual blockers, verify PG runner and add CP79-specific coverage before claiming CP81 completion.

---

# CP79 — Consolidated CP75–79 Super Admin BANK rehearsal, RBAC, and QA (development hold)

Base: CP74(1). CP75 adds own-shift BNS/BNB single-leg synthetic BANK settlement and handover using existing BANK_CLEARING and no cash movement. CP76 preserves Manager-only operational acknowledgment and existing Accounting Viewer/Editor plus advanced approval boundaries. CP77 validates settlement evidence and its exact clearing entry before handover and independent acknowledgment. CP78 adds targeted domain/HTTP and negative coverage. CP79 packages the final full source and evidence.

QA actual: 29/29 targeted, 1534/1534 full regression (288 test files, zero failed/cancelled/skipped), 12/12 dedicated JSON HTTP security cases (cleanup PASS), 646/646 JS syntax checks. 187 JSX/TS files not syntax checked here; no TypeScript runtime installed. Candidate fingerprint unchanged. Evidence: docs/checkpoint-v20-79-evidence. PostgreSQL, browser, Windows, production build/typecheck and manual QA NOT RUN. Existing three theme definitions, public/static demo and migrations preserved. No new accounting formulas/policy or production bank integration. Journal remains PENDING_POLICY; partial/mixed payments, final posting, generalized Dynamic RBAC and full operational parity remain incomplete. Use the reproducible commands in evidence/scope.md; CP74 Windows/PG runner retained as historical coverage.

Next: additional scoped operational workflows and permission coverage, then PostgreSQL/browser/build runtime verification. Manual QA deferred.

---

# CP71 — Super Admin full cash settlement and physical handover (development hold)

Continues CP70. Existing maker directory, preview and commit now support SETTLE and HANDOVER for own active shift, one synthetic SELF customer, one denomination and one CASH leg, full payment only, independent approval event, valid version and context, exact request fields and fresh password/unused MFA. Both legacy and governance callers use shared settlement/handover domain functions; role and scope checks remain at their respective entry points. Preview includes cash, physical stock, reservations, clearing ledger count and journal status; financial dependencies are bound into the snapshot. No bank or partial settlement, no role impersonation, no final accounting posting. BNS increases cash and later releases reservation and delivers stock; BNB decreases cash and later receives stock. A single SIMULATION_CLEARING_ONLY entry is recorded at settlement. Handover enters FINANCIAL_REVIEW with PENDING_POLICY; shift close/release remains blocked pending resolution. This is a deliberate rehearsal-only boundary, not a complete production workflow. No migrations or financial formula changes. UI in governance workspace updated; no static demo changes.

QA: 34/34 targeted including real JSON HTTP BNS with MFA and replay denial, BNS/BNB domain lifecycle, legacy settlement and evidence tests. One initial regression failure exposed accidental added field in legacy review projection, fixed and all eight shards rerun on final source. Final regression 1509/1509 from 282 files, zero failed/skipped/cancelled; syntax parse 812/812 (not production build/typecheck). Candidate fingerprint unchanged. Evidence docs/checkpoint-v20-71-evidence. CP71 dedicated PostgreSQL runner prepares 17 cases including BNS financial lifecycle and independent connection readback; actual PostgreSQL, browser, production build, Windows and dedicated runtime security NOT RUN. Generalized Dynamic RBAC, final accounting and formal UAT remain incomplete.

Windows: RUN_CP71_QA.cmd (full), or -Mode json, postgresql, rbac-security. Synthetic disposable local data only. No immediate manual QA requested; next priority permission coverage, accounting workflow resolution and consolidated runtime QA.

---

# CP70 — Super Admin own-shift synthetic transaction maker (development hold)

Continues CP69. Dedicated governance maker directory, preview and commit at GET permissions/admin/maker, POST permissions/admin/maker-preview, PUT permissions/admin/maker support CREATE, UPDATE, SUBMIT, ARCHIVE and CANCEL. One active synthetic SELF customer, one rate/denomination with quote unit 1, one CASH or BANK leg, mandatory synthetic REVIEW checklist and independent review. Existing transaction draft and submission business logic is extracted into shared internal functions; ordinary endpoint role/owner authorization remains unchanged. Every write requires fresh password and unused MFA, exact fields, own active shift and matching context/policy version, transaction version, deterministic snapshot bound to scoped domain dependencies and original identity. A cloned state is used for preview and validated commit, so preview and rejected domain operations are nonmutating. Draft creation/update leaves balances, ledger, stock and invoice counter unchanged; BNS submit reserves stock and BNB does not receive stock; both require independent approval. Cancellation of an eligible unpaid own submission releases the BNS reservation. Archival/cancellation provide a path to clear pending shift work. No settlement, handover, real KYC or multi-line/multi-leg authoring by Super Admin, no legacy role impersonation, no generalized dynamic grant completion. The three-theme governance workspace has a Transaksi shift sendiri panel. Dedicated maker preview/commit can be conservative: unrelated changes within the tenant may require preview refresh. Whole-state clone is intended for isolated rehearsal only, not proven scalable.

QA: initial test exposed missing expected_version in cancellation, fixed; final targeted 11/11 including HTTP lifecycle with fresh MFA and replay denial, BNS and BNB domain tests, independent Manager approval and evidence checks. Full regression 1502/1502 from 280 files in eight disjoint shards; zero failures, skips or cancellations. Syntax parse 806/806 using installed global TypeScript (not production build/typecheck). Fingerprint unchanged before/after. Evidence docs/checkpoint-v20-70-evidence. Runner CP70 prepares 16 disposable PostgreSQL RBAC cases; new case covers BNS create/submit/cancel with independent connection readback, actual PostgreSQL runtime NOT RUN. Browser, production build, Windows runner, dedicated runtime security QA NOT RUN. No migrations, financial formula changes or static demo changes. Full operational Super Admin and all-module Dynamic RBAC remain incomplete; formal UAT/accounting policy pending.

Windows: RUN_CP70_QA.cmd (full), or -Mode json, postgresql, rbac-security. Synthetic disposable local data only; evidence QA_CP70_RESULTS. No immediate manual QA requested. Next: controlled settlement and handover after independent approval, then remaining permissions and consolidated runtime QA.

---

# CP69 — Super Admin own assignment and shift lifecycle (development hold)

Continues CP68. Dedicated governance operator context is stored on the canonical account as `operator_assignment` (branch, location, monotonic version), while the canonical branch/location remain null and ordinary login stays blocked. GET permissions/admin/operator, POST permissions/admin/operator-preview and PUT permissions/admin/operator implement ASSIGN, OPEN, CLOSE and RELEASE with tenant-scoped active branch/location, exact request fields, fresh password/unused MFA, expected policy revision/context version and snapshot. A context version increment on every action prevents stale preview replay after open/close cycles. Assignment and release require no active work or own shift; opening requires no existing shift or unfinished transaction at the location; closing requires own shift, matching cash and no pending work. The shared existing shift domain writes SHIFT_OPENED/CLOSED and actual Super Admin identity; other users cannot close a Super Admin shift. Cash, stock, transactions and ledger unchanged. UI adds Assignment & shift sendiri in the shared governance workspace. No draft/settlement/handover authority or impersonation. A reserved assignment is not exclusive until the shift is opened; concurrent location occupation is checked again at commit.

QA: 27/27 targeted (including full HTTP lifecycle with fresh MFA); initial combined HTTP test hit the existing five-minute governance session deadline and was corrected by re-login, not extending session lifetime. 1494/1494 full regression, 278 files, eight disjoint shards, zero failed/skipped/cancelled; 800/800 syntax parse using global TypeScript, not build or typecheck. Candidate fingerprint identical before/after. Evidence docs/checkpoint-v20-69-evidence. PostgreSQL RBAC suite prepares 15 scenarios including canonical context persistence and own shift lifecycle via independent database connection. Actual PostgreSQL RBAC, browser, production build, Windows runner and dedicated runtime security not executed here. No migrations, financial formulas or static demo changes. Full operational Super Admin, generalized grants, accounting policy and formal UAT remain incomplete.

Windows: RUN_CP69_QA.cmd (full), or -Mode json, postgresql, rbac-security. Synthetic disposable local data only; evidence QA_CP69_RESULTS. No immediate manual QA requested. Next: controlled BNS/BNB draft creation/submission bound to own shift, independent review, then remaining financial execution and consolidated runtime QA.

---

# CP68 — Super Admin independent transaction approval (development hold)

Continues CP67 without changing financial formulas or legacy role authorization. Dedicated governance review directory/preview/commit and shared three-theme panel support **approval only** of submitted BNS/BNB for active synthetic customers, SELF representation, completed demo documents, pending review, unpaid, no TKM indicators/import and independent maker. Preview binds actor, policy revision, version, full record/customer fingerprint and reason. The same review mutation as Manager/Compliance is used; the governance endpoint requires password and unused MFA. Approval preserves balances, reservations, original maker and transaction workflow. Reject, high-risk/TKM, imports, representatives, draft creation, settlement and handover remain blocked on governance routes. No role impersonation. Super Admin draft creation still needs a safe own-shift/assignment design, not a bypass.

QA: 12/12 targeted tests (including existing HTTP governance and settlement); 1485/1485 full regression across 276 files, eight disjoint shards. Shards 7 and 8 initially interrupted and subsequently completed separately; raw partial logs retained but not counted. 793/793 source syntax parse using installed global TypeScript (not typecheck/build). Source fingerprints identical. Evidence: docs/checkpoint-v20-68-evidence. PostgreSQL RBAC runner has 14 scenarios prepared, new independent BNS/BNB review persistence test. Actual PostgreSQL RBAC, browser, build, Windows runner and dedicated runtime security QA not executed here. Previous CP55/57 runtime baselines are historical. No migrations, static demo or financial formula changes. Full Super Admin, generalized grants, final accounting policy and UAT remain incomplete.

Windows: RUN_CP68_QA.cmd (full) or -Mode json, postgresql, rbac-security. Synthetic disposable local data only. Evidence QA_CP68_RESULTS. No immediate manual QA requested. Next: explicit operational scope and own-shift design for Super Admin transaction creation, remaining permissions, then consolidated runtime QA.

---

# CP67 — Super Admin inventory and cash oversight (development hold)

Source: CP66. Dedicated governance GET permissions/admin/balances exposes tenant-only stock positions (physical, reserved, available, minimum) and cash balances per branch/location. POST permissions/admin/stock-minimum-preview and PUT permissions/admin/stock-minimum permit changing only the stock minimum threshold in pieces. Canonical stock fingerprint, current permission revision, exact request fields, a reason, fresh password/TOTP and preview snapshot are required. Duplicate and invalid positions fail closed. Audit event STOCK_MINIMUM_CHANGED retains the actual Super Admin actor. No physical stock, reservation, cash, transactions, ledger, other tenants, or role assignments are changed. Governance sessions remain barred from regular operational endpoints. Shared governance UI has Inventaris & kas tab, stock search, cash/stock tables, low-stock status, preview and MFA, and reload after uncertain write. Cash movement, stock transfer, adjustment, physical counts, shift and settlement mutations remain unavailable to Super Admin.

QA: 11/11 targeted tests, including JSON HTTP governance. Complete regression 1477/1477 from 274 files, eight disjoint shards; no failures, skips or cancellations. Source fingerprint remained unchanged. 591/591 JavaScript modules passed VM syntax parsing. UI syntax evidence is in ui-parse.log; not a production build/typecheck. Evidence: docs/checkpoint-v20-67-evidence. PostgreSQL RBAC suite prepares 13 scenarios, including independent connection persistence, audit and preservation of financial balances. Actual PostgreSQL, browser, build, dedicated security runtime and Windows runner were not executed here. Previous runtime results remain historical baselines. No migration, financial formula or static demo changes. Full operational Super Admin, generalized role grants, final accounting policy and formal UAT remain incomplete.

Windows: RUN_CP67_QA.cmd (full) or -Mode json, postgresql, rbac-security. Local synthetic disposable data only; evidence folder QA_CP67_RESULTS. No immediate manual QA requested. Next priority: controlled BNS/BNB transaction authorization with independent review, without bypassing maker-checker; then consolidated runtime QA.

---

# CP66 — Super Admin synthetic customer label operations (development hold)

Source: CP65. Dedicated governance routes GET permissions/admin/customers, POST permissions/admin/customer-preview and PUT permissions/admin/customer expose only active, non-archived synthetic customer records in the authenticated tenant, projecting CIF, label, branch, type, ID and a canonical SHA-256 record fingerprint. Only the label may be updated, using existing domain validation, exact preview binding, policy revision, record fingerprint and fresh password/TOTP. Real actor recorded in CUSTOMER_UPDATED. No role impersonation. No creation, deletion, CIF merge, KYC decision, identity mutation, historical transaction changes or financial balance changes. Ordinary customer PATCH retains legacy role restrictions; shared validation rejects ambiguous IDs. The shared governance UI includes Kelola nasabah, search, preview, reauthentication and reload on uncertain write.

QA: initial targeted 9/9; targeted final 429/429; syntax 781/781. Complete unit/HTTP regression 1469/1469 across 272 files, eight disjoint shards, zero failures, skips or cancellations. Evidence: docs/checkpoint-v20-66-evidence. PostgreSQL RBAC suite now prepares 12 scenarios; new scenario verifies MFA, tampering/replay rejection, independent connection persistence and unchanged other customer/financial records. PostgreSQL, actual browser, build, dedicated security runtime and Windows runner not executed here (dependencies/runtimes unavailable). Earlier runtime results are historical baselines only. No schema, financial formula or static demo changes. Full operational Super Admin and generalized role grants remain incomplete. Final accounting policy and formal UAT pending.

Windows: RUN_CP66_QA.cmd (full) or -Mode json, postgresql, rbac-security. Local synthetic disposable data only; evidence folder QA_CP66_RESULTS. No immediate manual QA requested. Next priority: inventory/cash domain operations with explicit scope and business controls, followed by consolidated runtime QA.

---

# CP65 — Super Admin dedicated rate operations (development hold)

Source: CP64. Super Admin can now list active tenant rates, preview one price change and commit it through dedicated governance endpoints with fresh password/TOTP. Existing single-rate validation and audit mutation shared with the legacy Admin/Manager path. No role impersonation, no change to existing transactions, cash, stock or ledger. Policy revision, rate version and exact preview fingerprint are checked; stale or modified previews fail closed. Other ordinary operational endpoints remain blocked for governance sessions. No migration, static demo or financial formula changes.

Three endpoints: GET permissions/admin/rates, POST permissions/admin/rate-preview, PUT permissions/admin/rate. The shared governance workspace includes a Kelola kurs tab for Classic, Purity and Aura. Browser and actual PostgreSQL tests not run here. The PostgreSQL dedicated suite now has eleven prepared scenarios, including rate mutation, fresh MFA, second-connection persistence and financial-state invariance. Native SQL remains blocked in RBAC rehearsal.

QA: initial targeted 8/8; V2.0 and release-gate regression 387/387; source syntax 775/775. Full regression target 1461, 270 test files. Shard 2 completed 370/370 (366 top-level plus 4 nested); remaining shards recorded 255, 201 and 237 top-level passes respectively before execution limit. No failure recorded; full regression NOT COMPLETE. Logs in docs/checkpoint-v20-65-evidence. Earlier runtime evidence is not proof for CP65.

Windows: RUN_CP65_QA.cmd (full) or -Mode json, postgresql, rbac-security. Only synthetic local disposable databases. Evidence folder QA_CP65_RESULTS. Full Super Admin operational access, remaining role grants, production RBAC, accounting policy and formal UAT remain pending. No immediate manual QA requested.

## CP68 handoff
CP67 -> CP68: shared review decision function; dedicated governance approval-only route, client contracts and panel; synthetic pending BNS/BNB eligible only with independent maker and completed checklist, no TKM/import/representative cases. HTTP with MFA and replay rejection tested for both directions; balances and ledger unchanged. 1485/1485 unit/HTTP tests; 793/793 syntax. Evidence docs/checkpoint-v20-68-evidence. RUN_CP68_QA.cmd and 14-case PostgreSQL RBAC suite prepared, not executed. See README for constraints. Do not assume full operational access or feature freeze.

## VALORA V2.0 — Checkpoint 72: Independent operational reconciliation

- Adds a Manager-only, tenant/branch-scoped operational reconciliation queue (`GET accounting/operational-reviews`) and confirmation (`POST transactions/:id/operational-review`). Requires active canonical Manager, governance rehearsal, current accounting Editor and advanced `accounting.approve` permission for mutation, session binding via existing API policy, transaction version, permission revision, evidence fingerprint, reason and synthetic evidence reference. Uses ordinary authenticated Manager session, not a new fresh MFA challenge.
- Verifies a synthetic Super Admin own-shift cash transaction (single denomination, one cash leg, independent approval, verified payment, physical handover, matching event-time cash/stock deltas and exact two-line simulation clearing ledger). Open correction cases, malformed/duplicate proof and stale versions block confirmation.
- Confirmation is an append-only `SUPER_ADMIN_OPERATIONAL_RECONCILED` event; it does not change transaction workflow, journal, cash, stock or ledger. It permits Super Admin shift close, release and subsequent open if no other active work and actual cash matches. The transaction remains `FINANCIAL_REVIEW / PENDING_POLICY`, not final posting or accounting approval of HPP/COA. Evidence corruption or subsequent transaction change invalidates acknowledgment; no automatic re-acknowledgment or repair path is added.
- Manager accounting panel and Super Admin maker status are wired through shared UI. No schema migration, theme redesign, static demo, financial formula, or production activation.
- Validation: 1,517/1,517 unit/HTTP regression in eight nonoverlapping shards (284 files), 819/819 source syntax, 14/14 selected tests including actual JSON HTTP Manager confirmation, 11/11 evidence/release-gate tests. Fingerprint unchanged. Logs in `docs/checkpoint-v20-72-evidence`.
- `RUN_CP72_QA.cmd` / `npm run qa:pg:rbac72` prepare 18 disposable PostgreSQL RBAC cases. Production build, browser, PostgreSQL runtime, Windows runner and dedicated security runtime have not been executed for CP72. No release approval. Final accounting policy and broader permission/operational coverage remain pending.


# CP73 — Re-reconciliation and audit chain
- Prior checkpoint: CP72. Changes: independent Manager re-acknowledgment of valid changed evidence, append-only predecessor links, fail-closed history validation (forks, orphans, duplicate roots, version rollback, scope mismatch), shared accounting panel and QA runner.
- First acknowledgment keeps CP72 request format; subsequent confirmation must include previous_acknowledgment_id plus current evidence fingerprint and version. Only latest valid acknowledgment permits shift closure. Old records remain intact. No mutation of transaction, stock, cash or clearing ledger during acknowledgment.
- Tests: 1,523/1,523 from 285 files across 8 completed shards, 824/824 syntax, 15/15 targeted. Synthetic fixture version bumps simulate changed valid evidence; this is not a new correction execution API.
- New runner RUN_CP73_QA.cmd; PostgreSQL RBAC still 18 scenarios, existing reconciliation scenario extended. PostgreSQL runtime, browser, production build, Windows runner and dedicated security runtime not executed. Manager MFA re-authentication not added. Final accounting policy not changed, no migration or static demo changes. Other permission and operational gaps remain.


# CP74 — Dynamic RBAC stock count and dedicated editor role boundaries
- Continues CP73. Classifies exact `POST stock/count/record` as Stock Editor; existing count preview/history remain Viewer reads for Teller, Manager and Admin. Independent variance review remains Manager/Admin Editor and existing domain scope and maker-checker validation apply. Count recording/review does not alter stock, cash, or ledger.
- Shared server/client role boundary prevents unsupported registration and CIF merge mutations; dedicated registration, merger and master-management editor routes now retain legacy role ceilings in rehearsal. Entry/submit handlers check Editor permission; shared StockCount UI disables Viewer recording and review while leaving reads available across the three themes. No production activation or blanket cross-role privilege escalation.
- Initial HTTP test expected 401 for a revoked session's mutation; actual rehearsal dispatch returns 403 for the mutation. Corrected the assertion and separately verified GET me returns 401 after revocation. Fresh login with Viewer receives 403 on record and 200 on history. Manager independent review succeeds.
- Validation: 1,528/1,528 unit/HTTP regression across 287 test files and eight completed nonoverlapping shards, zero fail/skip/cancel; 26/26 targeted, five new tests, 831/831 syntax parsing with installed global TypeScript (not build/typecheck). Candidate fingerprint identical. Evidence docs/checkpoint-v20-74-evidence.
- RUN_CP74_QA.cmd / npm run qa:pg:rbac74 prepares 19 disposable PostgreSQL RBAC cases, including new stock count persistence and independent review. PostgreSQL runtime, production build, browser, Windows and dedicated security runtime NOT RUN. No migration, accounting formula, static demo or visual redesign. Full all-module RBAC, Super Admin operational parity, final accounting policy and formal UAT remain incomplete. Next prioritize remaining operational workflows, then consolidated runtime QA.
