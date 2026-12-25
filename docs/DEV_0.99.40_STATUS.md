# DEV 0.99.40 — Exchange Wizard UX & Visual Hierarchy

Cumulative from DEV 0.99.39; synthetic sandbox only. No production clearance.

## Implemented
- Five-stage progress strip with explicit current step number/name, semantic list and aria-current; compact single row at mobile widths, no clickable step jumps. Current route, navigation guards, draft step validation and persistence are unchanged.
- Customer selection: name and CIF in one column, selected indicator replaces redundant action on active CIF, required marker and focusable inline error on selection group rather than optional search input. Search label and filter behavior preserved. Customer selection still uses existing PATCH; no API changes. Selected row cannot be redundantly reselected to reset representation; change the representation field directly.
- Wizard heading, compact toolbar, scoped card layout, denomination and payment editor spacing, full-width representative lookup/table, 44px action targets, neutral amount summary and adaptive type for large amounts; desktop summary sticky below topbar. Live FX estimate and saved draft amount distinguished. No changes to financial calculation or API/client recovery logic.
- Step-specific help copy and retained inline errors, required fields, checkout safeguards. Mobile summary remains below editor, not a fixed overlay.

## Evidence
- npm test: 524/524 PASS; 0 fail, cancelled, skipped or todo. All previous tests preserved.
- TypeScript parser: 87/87 app JSX/TS/TSX syntax; browser QA/release scripts pass node --check. Not a typecheck or Next build.
- Chromium static representative HTML + actual stylesheet: 30 stage/viewport checks (five steps × six viewport sizes: 375, 600, 768, 900, 1366, 1680), six long amount checks and six selection error focus checks = 42 new fixture checks. Stress value Rp9.007.199.254.740.993. First runs caught <44px controls and an awkward amount wrap; corrected, and the picker fixture now fits at 375px. Final wizard fixture passed. Screen captures generated for five stages at 375/1366 plus selection error state. Markup is representative, not live React; values in previews synthetic.
- Regression fixtures: dashboard/navigation 9, shared UI 6, workspace filters 5, forms 5 = 25 checks. These passed before the final scoped heading-only CSS refinement; final wizard fixture passed afterward. Total 67 visual fixture checks (42 new, 25 regression), separate from application QA.
- One additional Playwright application scenario prepared, NOT RUN: invalid selection must focus selection group, no mutation on invalid advance, select existing CIF, compact table and refresh retains selection/version. Target 782 = 524 local + 209 browser + 7 rich + 42 PostgreSQL. Last fully verified Windows baseline remains DEV 0.99.5, 526/526. Browser, production build, PostgreSQL, formal UAT and independent security audit pending.

## Limitations and decisions
Visual design choice: neutral green amount emphasis, compact name/CIF cell and five compact step indicators on mobile; all labels remain in DOM. Long names may still require table scrolling on real data. Fixtures do not establish actual browser/React integration, accessibility compliance, or all role/state combinations. No new dependency, database migration, API, financial engine or capability changes. Native router transitions and global legacy CSS consolidation remain incomplete. Next focus: journal/review and customer operational UX. Do not downgrade databases with newer command statuses.
