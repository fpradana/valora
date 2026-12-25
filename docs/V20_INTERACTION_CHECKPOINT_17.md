# VALORA V2.0 — ChatGPT checkpoint 17

Incremental from CP16; build identity `0.99.139-ui.22` retained. No new Figma context (82 recorded). No API, schema, authorization policy or financial calculation changes.

## Batch 48 — Rate workspace read integrity
Shared controller requires a successful scoped read of both the rate master and favorites before publishing new data. Validates tenant/branch, unique rate IDs, numeric shape and noninverted spread, versions and favorite currency membership. Session fence runs between requests. Both edition branches show existing directory feedback and block stale workspace controls, with KPI placeholders during an unresolved read. Favorite and single-rate writes use the existing acknowledged-write recovery path. This is client-side defense, not a new server authorization rule.

## Batch 49 — Bulk rate recovery (Purity/Aura)
Native editor distinguishes stale rejection (reload only, no saved claim), invalid success response (reload, then verify history), and verified acknowledgement. Explicit false refresh is a failure. Non-edit/non-uncertain phases cannot invoke submit. Existing exact-payload replay and server idempotency retained. Frozen Classic bulk dialog unchanged; its internal status copy still needs review. No new dedicated workflow route.

## Batch 50 — Bulk stock location (Purity/Aura)
No implicit first-location selection. An explicit current branch/location is required and removed choices clear rather than fall back silently. Native bulk editor only submits from edit/uncertain phases. Classic launcher remains frozen and unchanged; server scope checks are unchanged.

## Verification and limitations
- Targeted 43/43, including 7 new tests. Syntax 653/653 with global TypeScript. Frozen Classic 37 files identical.
- Full unit/HTTP attempted; execution timed out after 841 passing emitted results without a terminal TAP summary. Reran from report-drilldown53.test.mjs onward: 320/320 with final summary, 3 exact overlapping test occurrences. 1158 distinct test occurrences covered by the two logs, no emitted failure/skip/todo; not a single uninterrupted full suite pass and not release-gate evidence. Updated expected unit count to 1158. CP16 synthetic preflight was not rerun.
- Offline npm ci failed with ENOTCACHED (xtend); no Next.js build, Playwright, PostgreSQL or rendered parity run. No production approval or UAT. Logs in `docs/checkpoint-v20-17-evidence/`.
- Browser acceptance still required for modal behavior with inert stale workspace, reload retry, scope changes and responsive layout. Verify Classic independently; dedicated workflows remain open.
