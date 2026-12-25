# DEV 0.99 HF1 (0.99.1)

## Actual Windows evidence for 0.99.0
Same run ID in all three uploaded summaries: 8bc44784c35044c282f38dd4c6765457. Unit 301/301, standard browser 149/150, rich browser 7/7, PG integration 41/41: total 498/499. Browser errors arrays empty; 171 PNG entries. Build, TypeScript, migration/reapply, backup/restore, PG projection integrity, scale and cleanup PASS. Release gate did not execute because full-stack runner exit 1. Overall QA remains FAIL, not a new fully passing baseline.

Single failed check: DEV94 local API read and write boundary in Next runtime, assertion 401 !== 400. Old check does not identify which of two expected-400 assertions failed. URL normalization into U+FFFD is a plausible cause, not confirmed by the original logs. No evidence of an auth bypass or financial failure.

## Fix
- `src/request-security.mjs`: reject U+FFFD in query keys/values in addition to invalid raw encoding and existing guards. Deliberate policy: literal replacement characters are rejected too; valid accented text remains supported. No permissive fallback to 401 for malformed query.
- `scripts/qa-browser.mjs`: use raw node:http for invalid query probes and exact JSON payload, with explicit labels. Both public health and protected customers routes must return 400/INVALID_QUERY for malformed and normalized forms; valid unauthenticated customers query must return 401; nonfinite JSON must return 400/INVALID_JSON. Existing origin/Host assertions retained.
- `tests/security94.test.mjs`: extend existing cases for both query forms and exact response codes, valid auth denial and nonfinite JSON. Total regression count unchanged.
- Version 0.99.1 (QA disposable prefix remains qa99). Gate requires current version, same run ID, all stages and 499 total; no relaxation.

## Actual HF1 verification
`npm test` 301/301 PASS, zero skipped/cancelled/todo. Browser script syntax `node --check` PASS. Acceptance trace verifier PASS. Next build, full TypeScript, browser, PG and scale not rerun locally. No dependencies, migrations, financial logic or role changes. Formal 218 UAT remain NOT_RUN. Production gate closed.

## Retest
Extract new archive, npm.cmd install, npm.cmd pkg get version (0.99.1), .\RUN_PG_ALL_QA.cmd. Use local disposable QA only. Send same five artifacts from the new invocation. Target 499/499 and AUTOMATED_QA_PASS. Keep 0.99.0 evidence distinct from HF1.
