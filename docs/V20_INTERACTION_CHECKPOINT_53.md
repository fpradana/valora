# CP53 — remediation from CP52 local runtime evidence (iterations 180–184)

## Baseline confirmed
CP52 local source fingerprint: SHA-256 e3c0127dd5b3d2173fd66cbdba34bc44ef420dc1361a5482afed80c649de9c83, 882 files. It matches the archived CP52 source. Local unit/HTTP 1395/1395, build, TypeScript, HTTP health, preflight and synthetic seeds passed. Browser standard 233/261; rich 3/7; governance 1 passed, 1 failed, 8 not run. No PostgreSQL or UAT. See checkpoint-v20-53-evidence/cp52-local-qa-summary.json. These results belong to CP52, not CP53.

## Remediation
- 180: missing invoice presentation imports in active Classic V2 admin workspace, restoring the existing presentation and validation functions without altering invoice algorithms.
- 181: journal select caret CSS, preserving background color and explicit inset icon; no new styling of frozen classic baseline.
- 182: standard/rich QA now verifies actual desktop headings, opens analytics disclosure before checking detail and scopes queries; compact KPI test reads actual desktop metric articles with geometry, contrast, order checks intact.
- 183: governance selector explicit accessible name (including assignment fields); theme test uses semantic combobox, phase-only diagnostic on failure. CP52 had no precise failure selector, so this is a targeted hypothesis requiring rerun. Audit private URL resets page to one as required; portable URL pagination still explicitly tested. Document test now checks the intentional inert route during refresh before opening the dialog; duplicate submission and save lock checks retained. It no longer tests opening the dialog during the inert refresh, which the current navigation contract forbids.
- 184: QA runner CP53, updated exact unit gate (1399), more complete allowlisted logs in evidence; old runner kept. No change to RBAC policy, financial logic, migrations, static demo, nor release authorization.

## Runtime verification
CP53 source-level regression is recorded separately. CP53 build, TypeScript, browser and PostgreSQL are not verified in this environment. Do not infer that CP52's 28 standard failures or 4 rich failures are resolved until local rerun. Seven invoice runtime exceptions in CP52 may have caused cascading failures; independent cash, logout and other tests remain subject to rerun. The original test names and expected standard/rich case counts are preserved. No new manual acceptance criteria are waived.

## Run
Extract CP53 into a clean folder. Run `RUN_CP53_QA.cmd` using synthetic data only, no production credentials. Upload ZIP under `QA_CP53_RESULTS`. Default does not need Google Cloud or PostgreSQL. `-PostgreSQL` is separate and only after a suitable disposable local PostgreSQL instance is prepared. Release remains blocked.
