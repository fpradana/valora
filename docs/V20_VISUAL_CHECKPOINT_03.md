# VALORA V2.0 — ChatGPT checkpoint 03

Incremental visual implementation from checkpoint 02. Build identity 0.99.139-ui.22 retained. Figma unchanged. No changes to API, database, authorization or frozen Classic source/bundles.

## Implementation batches

1. Compact transaction workspace, all three editions: five-step progress, 260px transaction summary, independently colored surfaces, field heights/radii, error/focus states, and action footer. The 1000–1050px breakpoint targets the 1024px Figma reference. If the expanded rail leaves less than 780px available, the panels stack. Native toolbar, navigation, and additional validation controls remain intentionally available; this is not an exact reproduction of the simplified prototype.
2. Payment allocation presentation in non-Classic BNS/BNB: three figures (planned amount, allocated amount, difference), exact BigInt arithmetic on existing draft values, explicit excess or remainder label. Existing validation, save, submit, and recovery callbacks unchanged. Classic retains frozen markup, with compact CSS improvements only. No actual settlement or accounting effect.
3. Aura compact customer directory: card register with existing scoped and paginated rows, sort callbacks, masked identity, KYC/CIF badges, profile/edit actions, and switch to standard table. Archive/monitoring and nonmatching schemas retain table mode. No new mutation or customer identity fields. Existing full-page master-detail and full registration are still partial.

## Figma evidence

Direct design contexts, screenshots and interaction contexts read for Classic BNS currency detail 92:4264, Purity BNS payment 97:5927, Aura BNB payment 104:11195 (1024px). Prior Aura directory reference 152:16565 reused. Existing native icons and controls remain; no remote temporary Figma assets added. The 260px summary, 12px workspace gaps, 42px inputs, progress row, and per-edition surfaces are grounded in those references. The route map now contains 20 CONTEXT_READ entries of 2,188; this label means direct context read, not visual match. Nine permission states remain UNVERIFIED.

## QA

- Targeted Node suite: 88/88, including existing frozen Classic integrity checks and three new presentation tests. Release gate expected unit count updated to 1082, not a claim of full-suite pass.
- Syntax: 619/619. CSS PostCSS parser: PASS. Logs in checkpoint-v20-03-evidence/.
- No fresh Next.js build, live screenshot, Playwright or PostgreSQL execution: project dependencies not installed in this environment. No rendered geometry or full pixel-parity claim.
- Windows acceptance: extract separately, preserve local environment and database, npm ci, npm run build, run targeted browser tests and full QA before accepting. Compare BNS/BNB at 1024px with collapsed and expanded rail, multiple payment legs, allocation errors, long amounts, back/save/submit, then test Aura directory cards and table switch, sort, pagination, filter, profile/edit, and archive/monitoring fallback. Keep all pre-existing workflows and access controls.
- Remaining: desktop shell and dashboard migration, full registration and customer lifecycle, module-specific layouts, direct visual comparison and full regression.
