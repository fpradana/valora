# VALORA UI 1.8 — Operational detail
Build 0.99.139-ui.9. Baseline UI 1.7 (0.99.139-ui.8). Synthetic-data sandbox only.

## Changes
- Dedicated `WizardHeader`, `WizardProgress`, `WizardFooter`, `WizardTotal` view functions for Purity and Aura (26 registered renderer pairs total). Purity uses analytical, numbered horizontal tiles and a navy amount module. Aura uses an editorial heading, segmented progress strip, and a vertical rail on wide screens; the rail moves above the editor below 1450px to avoid a compressed three-column layout. Existing accessible role/listitem, current-step marker and navigation hints retained.
- Separate spacing, editor surfaces, totals, summary status alignment and footer treatment for each theme. Modal/drawer headings distinguish Purity's icon tile and Aura's editorial marker. Correct field/action spacing and inline Aura error icon; retain keyboard focus outline in edition color.
- Theme preference remains browser/account-local. Classic markup fallback, all business callbacks, API, financial rules, persistence, and permissions retained. No new dependency.

## Evidence and limitations
- 36 initial-state source JSX snapshots: 5 transaction steps × 2 directions × 3 editions, plus 2 dialog types × 3 editions. 144/144 Chromium geometry cases at 375, 1024, 1366, 1600px (page/selected component overflow, field width, step visibility, dialog label).
- 16/16 targeted checks for Purity foreground colors, Aura summary row shape, modal field/action gaps and inline error layout. This is not full WCAG certification.
- 12/12 Classic operation/dialog snapshots exactly match baseline markup (with the same harness). 43/43 selected Node tests for theme, accessibility, UI helpers, wizard read, validation, registration and stock.
- Snapshot harness uses JSX transpilation, stubbed React hooks, synthetic draft, static representative shell. It does not execute live Next.js, actual fetches, focus restoration, save/submit, theme changes or all 59 routes. Step 1 customer lookup is in initial read state. No claims of full release acceptance or all pages completed.
- Run scripts/ui18-audit/render-operations.cjs PROJECT OUTPUT with VALORA_TYPESCRIPT_PATH pointing to installed TypeScript if needed, followed by geometry.py and details.py (Python Playwright/Chromium). Browser tests use static source markup. Full application QA must be performed with installed dependencies.
