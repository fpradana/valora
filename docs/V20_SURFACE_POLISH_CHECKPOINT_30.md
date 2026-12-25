# CP30 — Active surface polish (iterations 87–89)

Baseline CP29. Build identity 0.99.139-ui.22 unchanged. No API, database, RBAC or financial logic changes.

- **87 — Empty register recovery:** when local filtering returns zero rows with a nondefault page size, preserve the size selector and contextual empty message. Page remains clamped to 1. Remote empty and out-of-range behavior preserved. Applies to active shared table, not frozen Classic table.
- **88 — Active panel hierarchy:** scope common min/max-width, wrapping, and action layout to active shared panels across three themes. Keep native edition typography, color, radius, and markup. Wrap long page/panel titles; stack Aura directory intro and Purity page header at <=600px; constrain action buttons and minimum 44px height on narrow screens. Breakpoint and sizing are implementation decisions, not new Figma measurements.
- **89 — Focus and validation:** visible inset keyboard outlines for active table controls and scroll regions; command result labels wrap without shrinking icons. Add six unit/source contract tests. Full suite split into four non-overlapping shards.

Verification: related 179/179 (includes targeted 32/32), full sharded unit/HTTP 1242/1242 (300+327+307+308; each exit 0, no failures/skips), syntax 690/690, CSS syntax 20 qualified rules, frozen Classic 37/37 unchanged. Test inventory 1242. No new dependencies or Figma contexts; no rendered visual/computed-style validation. Next.js production build, browser Playwright, PostgreSQL and UAT remain unverified. Sharded pass is not single invocation release gate acceptance. Evidence: docs/checkpoint-v20-30-evidence/.
