# DEV 0.99.38 — Shared Visual Foundation

## Scope and audit findings
Based on actual DEV 0.99.37 source; not a complete screen-by-screen visual audit. The shared stylesheet had cumulative overrides, mixed cream/green surfaces, prominent decoration, vertically centered shared upload controls, and excessively wrapped table labels at narrow widths. This checkpoint is a targeted shared-component improvement, not a new visual identity.

| Surface | Change | Evidence |
|---|---|---|
| Workspace, heading, panels | Neutral canvas, white surfaces, sans-serif page heading, flatter panel/metric hierarchy, restrained icon treatment; retain branded sidebar and primary green | Shared UI fixture |
| Form and filters | 44px controls in shared form/filter rules, inset select caret, disabled/readonly distinction, preserved inline errors/required markers | Shared UI, workspace85, form993 fixtures |
| UploadField | Full-width compact horizontal control, visible field name/required marker, selected filename and change affordance, container-width fallback; native file input retained, cancel does not clear previous file | Shared UI fixture; React scenario prepared but unrun |
| Table | Neutral headers, row separators, intact short status/action labels; narrow tables with four or more columns scroll inside table region | Shared UI fixture |
| Empty | Smaller icon and tighter spacing; existing semantic messages unchanged | Source audit only |
| Print | New rules scoped to screen; invoice print not verified | Source audit only |

UploadField is shared by transaction import, CIF import, KYC synthetic documents, opening stock and underlying documents. Legacy upload markup not using UploadField remains unchanged. No backend, dependencies, routing, database, permissions or financial engine changes. A compact upload control intentionally preserves an already selected file on chooser cancel or empty drop. UI fixtures use representative HTML and actual CSS, not a rendered React tree, actual data or functional page screenshot.

## Verification
- Local full suite: 524/524 (existing suite retained, no new backend tests); no failures/skips. Syntax checks: 87 application files and browser runner. Release gate: 524 local +207 browser +7 rich +42 PG =780, 256 deferred.
- Separate Chromium checks: new shared fixture at 375, 600, 768, 900, 1366, 1680; old workspace85 and form993 at 375, 768, 900, 1366, 1680 each; 16 total viewport checks. Shared fixture checks no document overflow, control sizing, inset caret, file name wrapping, narrow container, invalid/disabled states, native checkbox keyboard interaction and table region scroll. Existing fixtures cover layout, filter actions, keyboard/error focus and legacy upload width.
- Initial fixture revealed a 42px select caused by legacy specificity and broken mobile table word wraps; corrected before final rerun. Transition-sensitive border checks run with reduced motion enabled. New Playwright case prepared for actual import route, long filename, responsive layout and no mutation; not executed.
- Full Next.js build, full typecheck, browser E2E, PG concurrency/integration, formal UAT, security audit and production readiness remain unverified. Do not infer full WCAG compliance or actual visual parity from static fixtures. No changes to QA assertions except cumulative target; fixture checks separate from application target.

## Next
Audit actual rendered application screens when build/browser available; improve workspace header/sidebar hierarchy, action placement, complex operational forms and dashboard; remove conflicting CSS layers incrementally; native router transitions and SINTA/PRD parity remain open.
