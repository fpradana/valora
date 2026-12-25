# DEV 0.99.39 — Workspace Navigation & Dashboard Hierarchy

Cumulative from DEV 0.99.38. Synthetic sandbox only; no production clearance.

## Changes
- Flat forest sidebar, clearer unit context and selected item, compact menu search and account footer, logout glyph. Sidebar search trim and explicit clear; collapse resets hidden filter; help remains accessible in collapsed state, with current-page marker.
- Neutral 60px topbar and simulation badge; password button visible at compact widths. Breadcrumb and existing navigation guard remain unchanged.
- Dashboard heading removes redundant workspace eyebrow. Timestamp remains visible at compact widths. Four neutral KPI cards, 2-column mobile layout at 375–600px. Exchange action cards use compact code, title, description and explicit start action; accessible names retain Mulai BNS/BNB. Compliance/Admin queue visual changes to list rows. Status row density and panel header alignment refined.
- No new dependency, API, database, financial engine or capability changes. The stylesheet contains scoped screen-only rules; legacy CSS has not been fully consolidated. No native router transition work.

## Evidence
- npm test: 524/524 pass, zero fail/cancelled/skipped/todo (test-results-dev9939.txt).
- TypeScript parser: 87/87 app files, script syntax checked; not a Next build or typecheck.
- New Chromium fixtures: 7 dashboard viewport combinations (375×812, 600×850, 768×900, 900×650, 1366×650, 1366×900, 1680×1000), including mobile drawer/desktop collapse checks and 2 representative queue layouts. See visual-fixture-dev9939.txt. Fixtures are representative static HTML with actual CSS, not live React screenshots; queue fixture isolates the queue panel, not full Compliance dashboard.
- Regression fixtures: shared UI 6, workspace filters 5, forms 5; see visual-*-regression-dev9939.txt. Total 25 visual fixture checks, separate from application target.
- One new Playwright application scenario prepared, NOT RUN: menu search reset, collapse, help, transaction action accessibility. Target application checks 781 = 524 local + 208 browser + 7 rich + 42 PostgreSQL. Last fully verified Windows baseline 0.99.5 (526/526). Browser, production build, PostgreSQL, formal UAT and independent audit remain pending.

## Limitations and decisions
The flat green/neutral visual direction and 240px expanded desktop sidebar are design decisions for this increment. Static fixture checks do not establish interaction correctness, all-role dashboard fidelity, accessibility compliance, or performance improvements. Remaining UI overhaul: exchange wizard, journal/customer and operational screens, CSS consolidation. Native router transitions still pending. Do not downgrade databases that use newer command reconciliation statuses.
