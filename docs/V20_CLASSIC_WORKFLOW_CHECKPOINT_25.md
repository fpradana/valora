# VALORA V2.0 — ChatGPT checkpoint 25

Incremental from CP24; build identity 0.99.139-ui.22 retained. No server API, database, RBAC policy, financial algorithms, or CSS changes.

## Iteration 72 — Classic settlement and CIF merge entry points
- The live Classic CustomerDirectory and TransactionDetail use narrow V2 component overrides in `app/classic-v20/`. The original frozen component modules and legacy CSS are untouched. Original customer-detail and invoice components remain in use.
- Settlement button selects the exact allocation ID and enters the dedicated route via shared controller, retaining journal/review origin. CIF merge button enters the dedicated workflow directly (avoids nesting a second command in the Classic directory's existing call gate). Customer creation and merge buttons are disabled while busy or the read is blocked.

## Iteration 73 — Classic rate and master status entry points
- Classic rate group action uses an explicit active row anchor and opens the fresh scoped bulk-rate workspace. The local duplicate bulk editor is removed from the live Classic rate override.
- Classic master row action uses the selected row and shared master-status controller. Original reporting component remains in use. All ten previously prioritized dedicated workflow entry points are now wired in the source for all three themes; actual runtime behavior is not yet verified.
- Versioned overrides intentionally preserve the frozen baseline. They duplicate portions of legacy component source, so changes to these screens must be maintained in the active V2 files; consolidate after acceptance rather than silently modifying the baseline.

## Iteration 74 — Settlement scope and QA scenario migration
- Dedicated settlement preflight checks tenant, branch, and location scope (mirroring existing server scope), rejects an unsafe next version, and verifies the receipt against the exact expected version. Server remains authoritative.
- Four existing Playwright scenarios in `scripts/qa-browser.mjs` now target the dedicated settlement, master status, bulk rate and merge pages, including explicit route or receipt checks. These scripts have not been executed in a browser. Other older QA scenarios (including customer creation and account creation) still assume legacy dialogs and need migration before final browser QA.

## QA
- Six new tests. Targeted run 25/25, related run 174/174 with exit 0, source syntax 684/684. A source assertion initially failed due to JSX prop order; retained the original order and added the new callback, then reran the related suite successfully. All 37 frozen Classic files match the baseline manifest and CP24 archive.
- Initial shard-1 attempt stopped at 258 passing test records with no recorded failures before timeout; that log is from before final browser-script/prop-order edits. Full suite inventory 1213, not a passing count. Release-gate inventory updated; full release gate not executed.
- No new Figma context or visual parity claim. Next.js dependencies unavailable locally; build, Playwright, PostgreSQL, rendered visual acceptance and UAT remain pending.
