# VALORA active context
Branch: work/cp90-cp94
Verified base: e2e51b1a2c30f79005e6e7dba7f53bec975816a7 (CP89)
Baseline CI: 51791599570 SUCCESS
CP89 reported regression 1555/1555, targeted 37/37, PostgreSQL 8/8 (stored evidence verified), build/typecheck PASS. Historical CP84 BANK 11/11 and CP74 19/19.

Current task: CP90 preparation and CI efficiency; no new financial business logic yet.
CP89 added synthetic customer registration, independent stock transfer receipt and independent transaction rejection. Unilateral cash/stock writes remain blocked for Super Admin pending maker-checker design. Partial/mixed settlement and final posting remain incomplete. Journal PENDING_POLICY. No real bank integration.

Preserve canonical identity, role ceilings, tenant/branch/location isolation, MFA, revision/snapshot/replay guards, financial atomicity and independent approval. Preserve Classic/Purity/Aura and static demo. Production HOLD; browser/manual/Windows QA deferred.

Read AGENTS.md and task-specific files. Historical evidence in HANDOFF.md and docs/checkpoint-v20-89-evidence/. Do not merge main. Next: CI batch gate and financial contract audit.

CI V2: explicit [batch-gate] commit marker triggers consolidated regression and disposable PostgreSQL matrix. Initial validation requested; results pending. No business logic changed.
