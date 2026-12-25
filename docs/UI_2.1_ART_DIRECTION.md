# VALORA UI 2.1 — Iconography & Interaction Detail
Build 0.99.139-ui.12, based on UI 2.0 (0.99.139-ui.11).

## Scope
- Separate 21 semantic icon glyphs per edition: Purity filled geometric and Aura light contour. Classic renderer untouched. Individual bespoke dashboard illustration assets are not replaced.
- Dedicated chart readouts: Purity four-column analytical strip, Aura editorial date medallion + two-column definition list. Chart totals, series state, selection callbacks and date data unchanged. Legend selected/off states, keyboard-visible date highlights, chart proportions, and BNB hue revised.
- Distinct SVG sort indicators, retaining the Table controller and accessible sort controls.
- Screen-only edition-specific CSS, tuned typography, hover, focus, invalid and disabled controls, reduced-motion support. Corrected inherited green editor, pagination select and Aura upload icon. Font stacks use installed system fonts, no bundled new fonts.
- No feature, API, route, database, financial logic, authorization, or preference persistence change. Classic remains default. Login and route-level presentation coverage remain unchanged.

## Verification in this environment
- 40/40 selected unit tests, output unit.log.
- 132/132 shell/dashboard geometry checks across 43 source snapshots at applicable widths; 36/36 component/page checks on 9 snapshots × 4 widths; final rerun after CSS/sort updates.
- 22/22 CSS detail checks in Chromium. Disabled and series-off state attributes deliberately injected into static snapshot for visual verification, not proof of React behavior. The reduced-motion test accepts transition-property none or effectively zero duration (existing global 0.01ms safety override); first run had 2 false failures because it required exactly 0s.
- 3/3 Classic body markup comparisons against UI 2.0: components, customer, journal. Not a full Classic visual regression.
- 40 source shell snapshots invoke supplied callbacks in the harness; 30 dedicated renderer pairs validated; no fallback for missing renderer. Snapshot harness transpiles JSX with a minimal React substitute. It is not the running Next.js application. No full app build, live theme switch or 59-route runtime acceptance performed.

## Reproduce
Install dependencies per README. For static source evidence (Node TypeScript and Python Playwright + Chromium needed), set VALORA_TYPESCRIPT_PATH if TypeScript is not locally resolvable. Run `node scripts/ui20-audit/render-shell.cjs <source-root> <evidence-root>/previews` and `node scripts/ui15-audit/render-components.cjs <source-root> <evidence-root>/component-previews`. Run `python scripts/ui20-audit/geometry.py <evidence-root>`, `python scripts/ui15-audit/geometry-components.py <evidence-root>` and `python scripts/ui21-audit/state-check.py <evidence-root>`. Scripts expect Linux Chromium at /usr/bin/chromium. Windows live application testing still requires dependencies and the original QA scripts.
