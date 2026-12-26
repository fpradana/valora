# VALORA active context
Branch: work/cp90-cp94
Verified base: e2e51b1a2c30f79005e6e7dba7f53bec975816a7 (CP89)
Baseline CI: 51791599570 SUCCESS
CP89 reported regression 1555/1555, targeted 37/37, PostgreSQL 8/8 (stored evidence verified), build/typecheck PASS. Historical CP84 BANK 11/11 and CP74 19/19.

Current task: CP91 integration. Internal cash request staging, preview and decision primitives implemented and tested; not exposed via HTTP.
CP89 added synthetic customer registration, independent stock transfer receipt and independent transaction rejection. Unilateral cash/stock writes remain blocked for Super Admin pending maker-checker design. Partial/mixed settlement and final posting remain incomplete. Journal PENDING_POLICY. No real bank integration.

Preserve canonical identity, role ceilings, tenant/branch/location isolation, MFA, revision/snapshot/replay guards, financial atomicity and independent approval. Preserve Classic/Purity/Aura and static demo. Production HOLD; browser/manual/Windows QA deferred.

Read AGENTS.md and task-specific files. Historical evidence in HANDOFF.md and docs/checkpoint-v20-89-evidence/. Do not merge main. Next: finish CP91 integration only.

CI V2: explicit [batch-gate] commit marker triggers consolidated regression and disposable PostgreSQL matrix. Validated on 1ce057aa03c6fdaafa8f05e2a3f85cbd2156e7e4: baseline run 51794611189 and PostgreSQL run 51794611349 SUCCESS. Regression 1555/1555, zero failed/skipped/cancelled; build/typecheck/smoke and all three PostgreSQL runners PASS. No business logic changed.

CP90 financial planning: reuse CP87/88 audit rather than repeating it. Prioritize a staged independent approval contract for cash movement; partial/mixed settlement and final posting remain policy-blocked until approved rules exist. Do not invent accounting policy.

CP91 verified source: 47257c5560af21ac0c2e845edf71538b45c3b6fc; baseline CI 51912774047 SUCCESS. Targeted tests in tests/cp91-cash-request.test.mjs. Latest full regression/PG gate predates request staging (067d2d31696b5a9e8cd0dcbf661494936e5db30d).
Reuse src/finance.mjs stageCashMovementRequest, previewCashMovementDecision, decideCashMovementRequest. Internal primitives currently require Manager/Admin; do not impersonate roles or trust client actors. Canonical API boundary, staged policy revision, actor-bound snapshot, fresh reauthentication where governance applies, active scope validation, backup validation, shared UI and disposable PG coverage remain TODO. Preserve legacy direct routes and ceilings; no claim of universal dual control. Read docs/checkpoint-v20-90-financial-contract.md.
Consolidate remaining CP91 changes in one implementation batch, run targeted tests only locally, push final [batch-gate], do not poll CI. Stop on unresolved policy/security blockers. No CP92+ scope.
