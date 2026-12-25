# VALORA UX 0.1 — Visual Foundation

Build `0.99.139-ux.1`; derived from RC139. **Independent internal visual sandbox, not an approved beta distribution.**

## Changes
- Add `public/valora-ux.css` as one screen-only presentation contract imported after `valora.css` by the Next app layout. Spacing tokens: 4, 6, 8, 12, 16, 20, 24, 32 px; desktop gutter 24–28 px, mobile 16 px; desktop panel 20 px, small panel 16 px. Existing higher-specificity domain-specific layouts are deliberately retained.
- Application shell, navigation grouping, heading rhythm, panel padding, form gaps, error/helper spacing, checkbox spacing, notices, toolbars, tables and sortable headers, pagination, uploads, dashboard cards, wizard panels and dialogs. Existing compact bands and specialized table rules retained.
- In `valora.css`, replace fixed 23px picker action offset with 0; parameterize the existing important generic toolbar padding and set picker padding token to 0. New stylesheet uses subgrid to align the search actions with actual control row, independent of wrapped label/error. Old browsers fall back to bottom alignment. No new `!important`.
- Version metadata changed in package.json and src/version.mjs. No feature, permission, data, API, money calculation or migration modifications. Print-only rules unchanged; no new external assets/dependencies.

## Evidence
- 48/48 standalone Chromium fixture scenarios passed (8 scenarios x 6 widths: 375, 600, 768, 900, 1366, 1680); 96 measured runs including the original RC139 CSS. Checks: viewport overflow, pagination/dialog overflow, form label/control/error gaps, picker alignment, matching desktop/tablet gutter. Table scroll is intentional. The fixture is simplified HTML representative of existing classes, not rendered React or a screenshot of live VALORA. Some inner layouts and interactions not exercised.
- 22/22 selected dependency-free Node tests passed (accessibility99780, field-accessibility9974, beta-ui-refinement116, workspace-registry9919). No skipped tests in this subset.
- Offline npm install failed: dependency @playwright/test not cached. No full build, live Next/React browser regression, role-by-role route audit, PostgreSQL QA, SINTA acceptance or UAT performed for this version. Do not reuse RC139 QA as UX01 evidence. Showcase pack unchanged, not loaded in fixture.
- Baseline vs UX fixture measurements and images available in separate evidence ZIP. Reproduce from root with Python playwright and Chromium: `python docs/ux01-browser-fixture.py`. Set optional `UX_BASELINE_CSS` to absolute path of untouched RC139 public/valora.css; `CHROMIUM_PATH` to browser executable; `UX_EVIDENCE_DIR` to output folder. Without baseline path runs UX only.

## Local Windows testing
Extract to a **new folder**. Node >=22.9. Use new disposable data only; never overwrite RC139 or use a real customer database.

```cmd
npm.cmd install
npm.cmd run seed:rich
npm.cmd run dev
```
Open http://127.0.0.1:3000. If retaining the previous rich dataset, stop RC139 and copy its synthetic `.valora` folder into the new project instead of running seed. Never run seed on a populated dataset. See original README for local config and authentication. Use the existing Showcase pack per its instructions if desired; no need to overwrite any real data. Verify package version `0.99.139-ux.1`.

## Next increment
UX 0.2: live captures for all 59 route patterns, prioritize journal, customer directory, review worklist and transaction wizard; simplify filter/KPI composition; inspect every adjacent element for inconsistent margins, alignment and scroll. Only integrate after actual browser regression and acceptance. No deployment from this candidate.
