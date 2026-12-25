# VALORA DEV 0.99.94 — Review Route Commit Regression Remediation

## Verified Windows evidence: 0.99.93
Input: valora-dev-0.99.93.zip. Standard reports share run ID 3c808f72bb1f40fd961b5cdb516ff165. Separate security run 73838cb47f0c4070b818668feb320657, same version. Unit 821/821, main browser 241/242, rich browser 7/7, PostgreSQL integration 42/42, dedicated security 16/16 (26/26 checkpoints, 13/13 stages). 1127/1128 cases pass. Browser errors array empty. Standard release gate not passed because full-stack runner and one browser case fail. Build, TypeScript, migration, backup/restore, scale benchmark, integrity and disposable cleanup pass.

## Diagnosis
`DEV9916 review detail and invoice deep links restore filters without URL search disclosure` expects `/workspace/review/{id}/detail` immediately after waiting for the transaction heading. At assertion time pathname is `/workspace/review`; failure diagnostics subsequently record the exact expected detail route, correct invoice heading and breadcrumb, idle main, and no visible errors. The actual test source has heading-before-URL assertions for both detail and invoice. This supports an assertion race, not a confirmed application routing bug; runtime retest is required. No application logic modified.

## Changes
- Reuse `waitForJournalCommit` in the existing DEV9916 scenario at seven route checkpoints: list entry, detail, refreshed detail, invoice, refreshed invoice, detail return, list return. Wait for exact pathname and portable query (`direction`), non-inert idle shell, idle main, exact level-one heading; recheck URL. No arbitrary delay or retries that hide incorrect routes. Reject private query, duplicate keys, unexpected keys and hash. Query expectation derived from the review route whitelist and default pagination/sorting.
- Keep original filter search, two reloads, direction restoration, private-search clearing, zero API writes, and persisted transaction equality checks. No browser case removed. Make DEV9916 required by name in release gate.
- Two new local regression cases: simulated delayed route commit and negative query tests; source contract for all seven waits, two reloads, privacy, no-write and gate assertions. Version 0.99.94; local regression 823; standard target 1114; dedicated target 16; overall target 1130.

## Executed local evidence
- Targeted 12/12 PASS (2 new, 4 previous route/visual helper tests, 6 release gate tests).
- Full unit/HTTP regression 823/823 PASS, zero fail/cancelled/skipped/todo; first tool attempt interrupted, complete rerun passed.
- `node --check scripts/qa-browser.mjs` PASS. No actual Next.js, Playwright, PostgreSQL, TypeScript or full preflight rerun locally. No `node_modules` in source. No changes to application logic, financial engine, MFA, schema, permissions or dependencies; production remains simulation-only.

## Windows retest
Extract 0.99.94 to new folder; `npm.cmd install`, `npm.cmd pkg get version`, then `RUN_PG_ALL_QA.cmd`. Prioritize standard regression because it contains the remaining failing case. If standard PASS, run `RUN_SECURITY_PG_QA.cmd` for same-version security acceptance. Send summaries/QA archives; never upload operational data, passwords, .env.local or MFA secrets. Prior 0.99.93 security success is valid historical evidence but cannot be counted as 0.99.94 acceptance. Formal UAT 0/218 remains unaccepted. Production architecture hardening deferred until stable full-stack baseline.
