# DEV 0.99.71 — Full-stack QA regression remediation

Baseline: exact DEV 0.99.70 source archive; uploaded Windows QA run f88b7f68b54649c88e8414368522b532.

## Windows evidence (0.99.70, historical, not 0.99.71 acceptance)
- Unit/HTTP, build, TypeScript, isolated Next runtime health, rich browser 7/7, standard and rich PostgreSQL integrity all PASS. Separate PostgreSQL integration 42/42, migration/reapply, backup/restore and scale benchmark PASS; full-stack runner FAIL.
- Browser log: 32 PASS, 22 FAIL; target 239, remaining 185 not completed. All 22 logged failures wait for obsolete `.crumb strong`. The actual breadcrumb in app/components/valora.jsx is a semantic nav/ol/li/span. Diagnostics show expected path, visible heading, active nav, mainBusy false and no visible errors; inspected failure screenshot confirms rendered exchange screen. This is evidence of a harness selector mismatch, not a full browser pass. Remaining cases unverified. Outer suite killed at six minutes; no complete browser-results.json produced.
- Scale: 10,000 drafts + 120 completed; scope and integrity PASS. Native page mixed p95 9.86 ms, adapter 605.51 ms; HTTP loopback journal p95 55.04 ms. Synthetic only, no production SLA.

## Remediation
- Independent acceptance map for 15 top-level sidebar destinations, including heading exceptions. Wait for expected committed pathname, semantic current breadcrumb, active sidebar, ready main and exact visible heading; then validate exact state, uniqueness and shell presence. Existing application-error assertion retained. No app code, financial engine, permissions, dependencies or schema changes. Query string remains permitted for list filters. Existing specialized deep-link tests retained.
- Failure diagnostics now read the semantic breadcrumb. Append-only browser-progress.jsonl stores START/RESULT records; explicitly incomplete, not release evidence. Final browser-results.json remains required, exact count, zero failures/errors, same version/run. Time budget raised from 360s to 900s to allow complete suite; per assertion timeout remains bounded. No skipped cases or automatic pass substitution.
- Four new local tests, 700/700 local regression PASS, zero failures/skips/cancellations/todo. Browser target remains 239, rich 7, PG 42; total 988. New release evidence required; build, TypeScript, browser, PostgreSQL and formal UAT not rerun for 0.99.71 in this environment. Formal UAT 0/218.

## Next step
Fresh extraction; npm.cmd install; npm.cmd pkg get version (0.99.71); RUN_PG_ALL_QA.cmd. Use isolated local synthetic DB only. Upload main ZIP and separate summaries/logs. If timeout, browser-progress.jsonl is useful to locate last started and completed case. Do not use old evidence to pass the release gate. Existing production policy and concurrency blockers remain open; no production acceptance.
