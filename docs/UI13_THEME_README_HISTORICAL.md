# VALORA UI 1.3 — Theme-specific visual refinement
Build 0.99.139-ui.4, based on UI 1.2. Synthetic sandbox only.

## What changed
Two independent, screen-only stylesheets, `valora-purity.css` and `valora-aura.css`, loaded after the existing theme system. Existing workflows, routing, business logic and role permissions are unchanged. Classic remains default; theme picker now uses thumbnails from rendered synthetic Teller fixtures, not generic wireframes. No third-party artwork included.

Purity: compact icon-tile navigation, open cool canvas, compact independent KPIs, turquoise/navy exchange actions, dark Teller status surface, 7:5 and 8:4 panel widths, small uppercase table headings, 22px ordinary desktop panels, 14px filters, 12px table cells, independent stepper and total treatment.

Aura: 204px floating navigation at desktop, translucent framed workspace, muted peach/lavender ambient background, editorial heading, 24px rounded panels, distinct charcoal primary actions, compact 2x2 KPIs alongside exchange actions, rates stacked with activity and status spanning rows at >=1250px, 13px table cells, soft filter surface, capsule tabs, individually styled stepper and transaction total. At smaller widths rules adapt; no change to data or source order of existing controls.

Both themes add targeted rules for directory/journal filters, configuration groups, report catalog, upload, dialogs, profile sections, and editor controls. Some routes still inherit common component styles rather than custom compositions. Login/print unchanged. Preference stays per account/tenant on browser; not synced across devices. Choose from header Tampilan.

## Evidence and limits
Initial expanded fixture audit: 49 states x 4 widths (375,1024,1366,1600) x 3 themes = 588/588 relative overflow checks passed. This allows baseline overflow and does not certify visual quality. Following the targeted stepper refinements, seven suites completed without new overflow regressions (468 combinations), and the remaining operational suite was rerun separately (120/120). 3/3 theme preference unit tests passed. Classic Teller fixture pixel comparison against UI 1.2 is recorded in evidence. Theme picker thumbnail markup change was made after fixture audit, not live browser-tested. Full Next.js build/runtime, all 59 route patterns, non-Teller dashboards, live dialog interaction, cross-browser and accessibility acceptance remain unverified. No claim of final UI approval.

Run: extract to new folder, npm.cmd install, npm.cmd run seed:rich (fresh synthetic environment only), npm.cmd run dev. Avoid reseeding existing datasets. Run existing QA before distributing.
