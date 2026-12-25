# DEV 0.86 — Dashboard, wizard and dialog refinement

Verified Windows baseline remains DEV 0.84 HF1, 458/458. This source is cumulative from DEV 0.85 and preserves the exact monitoring heading hotfix (level 1).

## Implementation
- Balanced dashboard KPI grid (4 desktop, 2 tablet, 1 narrow), aligned icon/label and readable long-value font sizing; period controls min 44px. Values, counts, scope and calculation unchanged.
- Explicit five-column stepper and two-column narrow layout, current step underline and retained aria-current. Wizard detail and summary grid, container-width-dependent editor rows, 44px fields/actions, separate save/exit alignment, no changes to action handlers or validation.
- Native dialog sticky heading/action spacing, scroll padding, 44px fields, and full-header sortable table styling (including inside modal/drawer). Native dialog focus/close logic unchanged.
- Existing browser scenarios DEV32/33 extended with responsive wizard and dialog sort geometry assertions; not yet run on actual application.

## Evidence and limitations
- Reopened actual DEV 0.84 HF1 QA PNGs: rich-screenshots/manager-01_1366.png, screenshots/DEV32_BNS_reopened_payment.png, screenshots/DEV31_modal_survives_reload.png. Focused review of three screenshots, not full visual acceptance.
- 272/272 backend regression PASS; 8 JSX files transpile syntax PASS. No full TypeScript check.
- `scripts/qa-workflow-fixture86.py`: 5 viewport checks (375, 768, 900, 1366, 1680), original stylesheet + synthetic HTML fixture; confirms layout bounds, controls, sticky modal safe area using programmatic focus/scrollIntoView, full-header sort geometry. Not React/Next.js, not real user workflow or independent WCAG audit. Existing DEV85 fixture rerun 5/5 PASS. Optional Python Playwright/Chromium only, no app dependency added.
- Full application browser, build, PG and UAT for DEV86 NOT_RUN. No formal parity status changes; no schema, security policy, financial engine or production gate change. No user QA required yet; continue gap closure with stable 0.84 HF1 preserved.
