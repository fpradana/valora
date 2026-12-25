# VALORA BETA 0.1 — RC Preparation 4 (0.99.106)
Baseline: exact published ZIP 0.99.105. User requests deferring Windows QA until beta feature completion. Last full-stack stable baseline remains 0.99.99 (1,160/1,160).

## Changes
- Optional template name, explicitly synthetic KUPVA code, and configurable number pattern in Admin invoice dialog and API. Tokens: {KUPVA}, {TYPE}, {YYYY}, {MM}, {DD}, {SERIES}, {SEQ}; uppercase literal alphanumeric segments, separators hyphen/underscore/dot. SEQ must be the final segment. Empty pattern retains legacy fixed format.
- Example for December 2026: pattern `{KUPVA}-{TYPE}-{YYYY}-{MM}-{SEQ}`, code `DEMO1` yields `BNS-DEMO-PATTERN-M202612-DEMO1-BNS-2026-12-000001`. Actual number depends on issuance and counter. DEMO, direction, pattern namespace and period remain mandatory. Validation caps pattern at 80 characters and rendered tail at 100, including maximum possible sequence. No path separator or unknown token. Code is not verified regulatory identity.
- Fixed and custom periodic formats share historical maximum within tenant/period/direction scope; global issuance watermark and immutable historical invoice/template retained. Preview of saved template remains nonreserving. Existing permissions unchanged.
- Migration 0022 adds optional typed columns; projection and administrative shadow updated. No dependency change.
- Five new local tests, one browser and one PostgreSQL test authored. Release gate expects named browser case. Total target 883 + 252 + 7 + 46 + 16 = 1,204; not a pass count.

## Evidence
- 72/72 targeted local tests (all beta test files, backlog80, parity08, migration-plan9999 and release99) on final source; 0 fail/skip/cancel. Nine MJS files passed node --check; operations.jsx TypeScript parser zero syntax diagnostics. Full cumulative regression NOT RUN; actual Next.js build, browser and PostgreSQL NOT RUN. No official feature or formal UAT acceptance claimed.

## Remaining
- SINTA 07-051 remains partial: preview before saving, completely arbitrary token sequence, automatic official KUPVA code. 07-053 subtitle and automatic header profile fallback still missing. Continue LKU historical opening evidence, remaining manual detail review, visual acceptance and deployment. Official regulator submission and formats remain restricted. No public host configured.
- Retain single cumulative final Windows QA only after beta work complete; no request for intermediate user QA.
