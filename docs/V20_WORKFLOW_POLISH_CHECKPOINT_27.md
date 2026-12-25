# VALORA V2.0 — Checkpoint 27
Incremental from CP26, iterations 78–80. Build identity unchanged.

## Iteration 78 — Responsive workflow surfaces
- Dedicated forms use wrapping flex layout (460px primary / 240px secondary preferred bases) instead of viewport-only columns. Panel container queries switch fields and receipts to one column at 470px available space; wide merge/bulk workspaces adapt at 760/560px. Narrow viewport fallback retained. Long values wrap and actions have 44px minimum height. No frozen CSS bundle edits.
- These are authored layout rules, not measurements of rendered screens. Breakpoints are implementation choices, not newly verified Figma dimensions.

## Iteration 79 — Receipt and validation focus
- Shared WorkflowResult announces acknowledged success or unverified receipt via status region and focuses once after busy clears; existing validation focus helper refuses hidden/inert/unrendered targets. Applies to dedicated CIF/admin/settlement/merge/rate/status and bulk completion. Unknown outcomes remain warnings, not success.
- Master status reason gets explicit field key and focus on invalid submission. No changes to financial payloads, permissions, API or storage.

## Iteration 80 — Stale merge interaction consistency
- A definitive STALE_VERSION outcome disables merge editing, comparison, selection and submission. Correct merge-specific recovery instruction; existing STALE_MERGE_PREVIEW/MERGE_BLOCKED handling still invalidates comparison for fresh preview. Uncertain-outcome retry remains unchanged.

## Evidence
- 6 new tests; 69/69 related, final 6/6 after CSS refinement, syntax 687/687, tinycss2 parse PASS. Full disjoint Node shards: 395 + 403 + 426 = 1224/1224, exit 0 each, no failed/skipped/cancelled. Release gate inventory 1224.
- Frozen Classic baseline 37/37 and ZIP integrity checked. No API, schema, RBAC or financial algorithm changes. No new Figma contexts. Next production build, browser runtime, PostgreSQL, visual parity, single-execution release gate and UAT not run.
- Rendered acceptance needed at 1440/1280/1024 with expanded and collapsed sidebar, plus narrow viewport fallback: no page overflow, accessible field labels and focus, local table scrolling, receipt and stale error behavior in all three themes. No assertion of browser success.
- Logs: `docs/checkpoint-v20-27-evidence/`.
