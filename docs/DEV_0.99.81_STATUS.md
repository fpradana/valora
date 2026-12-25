# DEV 0.99.81 — Full-stack UI/UX acceptance coverage

Baseline: exact cumulative source archive DEV 0.99.80. Last confirmed full-stack Windows run remains DEV 0.99.73 (999/999). No new Windows report supplied for DEV 0.99.80. This iteration changes the QA harness and metadata, not product UI or financial logic.

## Implemented
- Add three mandatory Playwright cases to the existing main browser runner: (1) empty login via Enter produces two inline errors with valid ARIA ID references, first-error focus, keyboard activation of both summary buttons and zero POST; (2) keyboard Tab and Enter skip navigation from fresh workspace document, focus main landmark and preserve URL/history with zero writes; (3) actual React administration dialog opens via keyboard, has an accessible modal name, initially focuses heading, keeps next Tab inside dialog, and clean Escape cancellation restores opener without writes or route change.
- Existing 239 browser cases retained. Browser target increases to 242. The release gate now requires the three named cases as well as exact count, unique passing names, no browser errors, version and run identity. Added negative regression for each missing mandatory case.
- Synchronize package/runtime version and unit target. No changes to app UI, dependency, database schema, authorization, API or financial engine.

## Executed evidence
- Node isolated preflight: 748/748 local tests PASS, no failed/cancelled/skipped/todo; in-memory performance, standard synthetic seed, rich synthetic seed and integrity, temporary cleanup PASS. Targeted release gate tests 6/6 PASS. Node syntax checks of modified runner and gate PASS.
- Dependency presence: Next.js, TypeScript, Playwright missing. New Playwright cases are authored, not executed; production build, full typecheck, main/rich browser and PostgreSQL NOT RUN on this version. The cases may reveal real application defects or require selector refinement. No actual visual acceptance or WCAG conformance claimed.
- Target = 748 + 242 + 7 + 42 = 1039. Formal UAT 218 cases NOT RUN. Release acceptance remains false.

## Windows retest (synthetic disposable DB only)
Extract in a fresh folder, run `npm.cmd install`, `npm.cmd pkg get version` (must be 0.99.81), `RUN_PG_ALL_QA.cmd`. Upload current run QA_RESULTS ZIP plus matching QA_PG_RESULTS and QA_PG_APP_RESULTS SUMMARY.json and postgres.log / pg-scale.log. Do not share credentials or .env.local. Inspect screenshots and new DEV9981 cases before visual acceptance. Keep stable baseline 0.99.73 intact.

## Manual visual acceptance remains open
See VISUAL_ACCEPTANCE_DEV_0.99.81.md. Automated tests cannot establish professional visual quality, all keyboard interactions, screen reader behavior, full WCAG compliance, regulator approval or formal UAT. Do not add features until new full-stack evidence is reviewed.
