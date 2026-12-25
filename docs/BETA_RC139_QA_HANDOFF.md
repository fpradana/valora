# RC139 — Browser QA remediation (build 0.99.139)

## Scope and observed evidence
Windows RC137 QA archive `valora-beta-0.1-rcprep35.zip`: standard browser 260/261, rich browser 5/7, unit/HTTP 1047/1047, PostgreSQL 48/48, dedicated security 16/16. Next build and TypeScript passed. These are historical results, not RC139 results. No change to runtime behavior other than version metadata; no schema changes or features.

| Failure | Root cause verified against source and Windows logs | Remediation |
|---|---|---|
| DEV9941 | Shared `.v12-filter-hint` matched both operational note and pending filter status | Scope to exact pending filter status; preserve appearance/disappearance, Enter submit, GET response, overflow and no-write assertions |
| Rich manager | `section.panel` with descendant heading matched outer report and nested drilldown | Scope both denomination and branch drilldown to `.v118-report-detail > section.panel`; retain unique transaction counts, subtotal, table, and receipt detail checks |
| Rich admin | QA assumed active-day default, but Admin starts in calendar mode; period notes and table scopes also too broad | Verify calendar 30 and 7 days, switch explicitly to active days, preserve active-day counts and currency period note, return to calendar and check zero mutations; scope chart and currency panel separately |

Node syntax checks passed on both QA scripts and version module. The new browser assertions have not been executed here; actual runtime requires installed dependencies and browser. No assertion skipped, no retry added to hide defects. Automated test target remains 1379 (1047 unit/HTTP, 261 browser, 7 rich browser, 48 PostgreSQL, 16 security).

## Windows rerun
Extract the RC139 ZIP to a fresh folder, use a local disposable PostgreSQL maintenance connection, and run in CMD:

```cmd
npm.cmd pkg get version
npm.cmd install && npx.cmd playwright install chromium && RUN_PG_ALL_QA.cmd && RUN_SECURITY_PG_QA.cmd
```

Expected version 0.99.139. If standard QA fails, retain logs; security may be run separately in the safe disposable environment. No production data or .env copied. Retain dependency lockfile for reproducibility. Send sanitized QA_RESULTS, QA_PG_RESULTS, QA_PG_APP_RESULTS, QA_SECURITY_RESULTS (matching new version/run IDs); do not send credentials, .env or private-beta. Never copy or relabel RC137 evidence as RC139.

## Release decision
GO for internal QA only. NO-GO for beta until actual rerun passes and manual acceptance/UAT and hosting checks are completed. Existing RC137 checklist is carried forward unchanged as a test specification (188 manual steps, 218 UAT scenarios, 10 hosting checks), not evidence. 103 partial review, 0/188 formal acceptance at last checkpoint. See `BETA_RC137_SINTA_ACCEPTANCE.md`, `UAT_EXECUTION_DEV_0.99.csv` and updated `BETA_RC139_DISTRIBUTION.md`. No real money/customer data, no regulatory submission. No additional feature work.

Local RC139 full unit/HTTP regression: 1047/1047 PASS; 0 failed, skipped, cancelled, todo.
