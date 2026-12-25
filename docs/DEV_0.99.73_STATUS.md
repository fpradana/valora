# DEV 0.99.73 — Final browser regression remediation

Baseline: DEV 0.99.72. Windows isolated PostgreSQL run ccf7ba8cff7549a7a3f816afe2fb5db7 (user evidence 2026-12-07T08-41-33-561Z.zip and separate PG logs/summaries).

## Observed results (0.99.72 only)
- Main browser: 237/239 PASS, 2 FAIL, no global errors. Failed DEV9920 rejected browser Forward (after dismissal original legal form URL not restored; screenshot shows dashboard; exact underlying browser traversal cause not proven) and DEV9964 stock transit empty-state text absent.
- Unit/HTTP: actual counters 705 tests, 705 pass, 0 fail/skipped/cancelled/todo, exit 0; stage incorrectly marked FAIL because release gate still specified 700. This is a packaging/QA configuration regression, not a unit test failure.
- Production build, TypeScript, HTTP health, rich browser 7/7, standard/rich canonical/projection integrity, PostgreSQL 42/42, migration/reapply, backup/restore, disposable cleanup, 10,000 drafts + 120 completed benchmark all PASS. Historical test case total 991/993. Overall release gate FAIL. Formal UAT NOT RUN.

## Changes (0.99.73)
- Release gate: exact local target 711, reflecting six new tests; browser 239, rich 7, PG 42 unchanged. Actual local log verified by testLogCount and independent preflight. Strict counts, skipped/failed rejection and same-version/run checks remain.
- Shared Table: normalize string empty-state config to {sub: text}, retain structured configuration and defaults. Fixes transit message as well as other existing rate/cash table callers; no data/financial change.
- Native history: capture actual browser entry key and position; refresh committed anchor when a form opens if URL matches; protect cancelable same-document traversal before URL change; avoid duplicate prompt for approved matching traversal. When popstate rollback is required, prefer exact same-document Navigation API entry key, using numeric history only on legacy browsers; track expected rollback, block workspace operations, quarantine unexpected return or failure/timeout. Both traversal promises observed. Browser runtime behavior remains unverified for this version. No silent automatic retry, no financial mutation.
- Browser QA DEV9920: keep assertions for original URL, open form, exactly one confirmation, subsequent successful Forward after discard. Additionally verify exact entry key where available; failure message names rollback phase. Diagnostics include synthetic path-only history entries and keys. DEV9964 original assertion remains unchanged. All 239 cases retained.

## Local evidence
- 711/711 unit/HTTP PASS; 33/33 targeted PASS; release gate exact count check PASS; independent preflight PASS (unit, performance, standard seed, rich seed/integrity, cleanup).
- Changed MJS syntax and two changed JSX syntax parsings PASS. This is not a full TypeScript check or build. Next/Playwright project dependencies absent locally; no production build, full browser, or PostgreSQL retest in this environment.
- No change to dependencies, financial engine, schema, RBAC or UAT status. New cumulative target: 999 = 711 + 239 + 7 + 42. All browser/PG evidence from 0.99.72 historical, cannot be promoted to 0.99.73.

## Retest
Extract fresh directory; npm.cmd install; npm.cmd pkg get version (0.99.73); RUN_PG_ALL_QA.cmd. Use disposable synthetic local PG only. Return QA zip plus both separate summary/log pairs. Do not mark as passed until all gates pass; formal UAT remains 0/218.
