# UI 1.9 — Data & Reporting Detail
Build 0.99.139-ui.10. Baseline UI 1.8. Synthetic sandbox only.

## Changes
- Dedicated ReportCard, ReportStage, ReportMetrics and AdminTab renderers for each alternative edition. Purity has independent icon tiles, inset filter workspace and boxed analytical metrics; Aura has an editorial numbered catalog, segmented neutral metrics, soft status strip and capsule admin navigation. Scope of catalog remains the controller's already-authorized rows. Selection, busy/disabled state, keyboard-native button semantics and callbacks are unchanged. Classic branches remain unchanged.
- Independent spacing and responsive rules for report filter, catalog, status, metadata, effective parameters, metrics, history filter, account action select and administration KPI band. No database, RBAC, financial calculations, API, report definition or routing changes. No new dependency.
- Administration changes apply to navigation across seven sections; data and config interiors have not been individually redesigned in every section. Login and theme-picker composition unchanged.

## Evidence
- 21 source snapshots: report SUMMARY idle/preview/saved and admin accounts/org/master/config, across three editions. Static harness transpiles source JSX with stubbed React hooks and synthetic data; representative shell, not live Next.js. 84/84 geometry checks (375, 1024, 1366, 1600 px); 22/22 targeted desktop detail checks. Horizontal scroll inside table containers intentional. Classic content markup 7/7 identical against UI 1.8 when using identical fixtures. 21/21 selected existing unit tests passed (report view, admin presentation/read, theme preference, accessibility). The full runtime, real route navigation, callbacks through live React, other report types, all 59 route patterns and theme-switch interaction still require verification. No formal visual acceptance claim.

## Reproduce
Use Node with TypeScript available, set VALORA_TYPESCRIPT_PATH to its local module if necessary. `node scripts/ui19-audit/render-data.cjs <source-root> <evidence-root>/previews` then `python scripts/ui19-audit/geometry.py <evidence-root>` and `python scripts/ui19-audit/detail.py <evidence-root>` with Playwright Python and `/usr/bin/chromium`. To test actual app use normal fresh sandbox install and build; keep existing beta source/data separate. Do not seed over existing data.
