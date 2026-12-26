# VALORA active context
Branch: work/cp90-cp94

## CP91 migration recovery — automated gate PASS

- Tested SHA: 21b65e81fbd5df125a130b83dff26789f2256f68. Baseline run 51931521330: regression 1570/1570, targeted 18/18, build/typecheck/HTTP smoke PASS. PostgreSQL run 51931521296: CP74 19/19, BANK84 11/11, CP91 combined 10/10; migration, cleanup and source integrity PASS.
- Root cause: CP91 canonical collection missing from replay SQL whitelist. scripts/migration-plan9999.mjs upgrades only the exact CP90 whitelist before strict validation; historical SQL unchanged. Regression covers idempotent transformation and tampered/missing/duplicate collections.
- Remaining: actual SQL migration rerun against populated CP91 database not explicitly verified; browser/manual/Windows QA deferred. CP92 authorization policy blocked; CP93 partial; CP94 acceptance pending. Production HOLD, no main merge. CP95A separate candidate, not merged.

CP91 staged cash HTTP/UI remains opt-in synthetic rehearsal, distinct canonical Manager/Admin cash Editors, active scope, session/revision-bound snapshot, fresh password and unused TOTP, atomic decision and command recovery. Super Admin ineligible; legacy ceilings and frozen themes unchanged.

Next: populated database migration replay QA, CP93 scope audit, CP94 evidence consolidation. No release or main merge.
