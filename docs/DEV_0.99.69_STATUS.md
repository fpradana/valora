# DEV 0.99.69 — Runtime Integration & Release Gate Verification

Baseline: exact DEV 0.99.68 cumulative archive. Synthetic-only. This checkpoint is not release acceptance.

## Changes
- Fix same-tab stale GET: capture revision at read start; if own successful/uncertain write publishes a different revision before read completion, reject old response with AbortError without quarantining the writing tab. Peer changes still quarantine. No automatic write retry or change to financial engine. Three new regression tests.
- Full-stack runner no longer falls back to Next dev when production build or typecheck fails. Browser evidence includes version and run_id; aggregate verifier rejects mismatched/missing provenance, even if every reported case passed. Two new regression tests. Metadata improves mix-up prevention, not cryptographic attestation.
- New `npm run qa:preflight` executes local regression, in-memory benchmark, standard and rich seed, rich integrity and cleanup independently of Next dependency installation. Uses disposable JSON directories and allowlisted environment. An initial authored preflight missed the --rich flag; fixed and rerun. Existing seed/domain behavior unchanged.
- Optional Python Playwright component probe uses a loopback-only fixture serving exact cross-tab module. Six cases authored; Chromium launched but navigation was blocked by administrator policy, so none verified. Not a substitute for actual Next app QA.

## Actual evidence
- Local regression 686/686 PASS, zero fail/skip/cancel/todo; targeted 19/19 PASS; 392/392 JS/TS syntax parsing PASS, Python probe parse PASS. Not a full typecheck.
- Final independent preflight PASS: standard seed 18 transactions; rich seed 102 transactions, 15 WIB business days, BKS/JKT/TGR, 44 shifts (42 closed), 97 ledger entries, debit = credit = IDR 462798500. Cleanup PASS. Benchmark 5000 synthetic in-memory transactions, 60 page queries, p50 0.35 ms, p95 1.917 ms; not HTTP/PG SLA.
- Dependency installation attempted: npm EAI_AGAIN registry.npmjs.org. Build attempted: next not found, exit 127. Local project TS/Next dependencies unavailable; full typecheck not run. Browser component probe: 6 BLOCKED (ERR_BLOCKED_BY_ADMINISTRATOR). Full Next browser 239 NOT RUN; rich browser 7 NOT RUN; PG 42 NOT RUN. Formal UAT 218 NOT RUN. Automated target 974 = 686 local + 239 browser + 7 rich browser + 42 PG; component probe separate and not counted. No change in dependency ranges, no package lock generated, no DB migration, no role or policy changes. No Windows QA or production acceptance.

## Next / release gate
Use fresh extracted source on authorized local machine with npm registry access and supported browser. Run npm install, then RUN_QA.cmd (JSON) and RUN_PG_ALL_QA.cmd only against disposable local PG QA databases per README. Return logs/ZIPs for remediation. Preflight is a separate diagnostic, not a release pass. Do not promote to V1.0 until real build, browser, PG and formal UAT gates are completed. Dependency versions remain ranges from prior source; reproducible lockfile remains a release concern.
