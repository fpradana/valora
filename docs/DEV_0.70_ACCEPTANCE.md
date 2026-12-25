# DEV70 acceptance evidence

| Delta | Local regression evidence | Remaining |
|---|---|---|
| Approved profile and document filters / export | customer60.test.mjs (3) | actual PG and browser, UAT |
| Denomination group and all report snapshot/role/export | report65.test.mjs (3), report15.test.mjs | browser drilldown, snapshot PDF/HTML rendering, UAT |
| Review scope/filter/pagination | review66.test.mjs (2), sql-read24.test.mjs | actual PG, browser UI local filter verification |
| Strict JSON + PDF context | hardening68.test.mjs (3), security07.test.mjs | HTTP browser regression, PDF visual QA |
| Prior DEV51–55 | all regressions retained | cumulative Windows runner |

See test-results-dev70.txt, syntax-results-dev70.txt, seed-validation-dev70.txt. Local 231/231 PASS; prepared PG/browser tests not executed. 14-report acceptance matrix tests internal contract only. No production or legal equivalence.
