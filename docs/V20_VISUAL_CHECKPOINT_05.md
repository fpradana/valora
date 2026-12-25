# VALORA V2.0 — ChatGPT checkpoint 05

Incremental source changes from checkpoint 04. Build identity stays 0.99.139-ui.22. Figma unchanged. No API, schema, RBAC policy or financial calculation changes; new UI navigation filters the existing authorized routes. Frozen Classic files and bundles unchanged.

## Implemented source batches

1. **Owner desktop:** Classic four separate KPI cards and branch register; Purity dark executive volume/cash band; Aura editorial volume/cash surfaces and branch cards. Composition is based on transaction counts (BNS/BNB), not IDR volume. Missing/invalid data and zero total remain explicit. Existing detailed analytics remain in a disclosure. Existing scoped branch rows retained; no per-branch review count fabricated. Aura branch progress bars not implemented.
2. **Compliance and Admin desktop:** role-specific queue, control dossier and capability-filtered module shortcuts. Classic grouped metrics/rows, Purity independent KPI cards and Admin module cards, Aura floating panels and control surfaces (Compliance counts integrated into worklist rather than duplicate KPI band). Admin branch location counts are not available in the existing dashboard response, so use the scoped transaction register instead; it is not a branch-location master. Extra existing analytics available through disclosure. These are source adaptations, not certified visual parity.
3. **Full transaction detail:** reference-based top plan-value band and workflow/review/payment status, with Classic white, Purity dark navy and Aura lavender surfaces. Original transaction controllers, existing detail panels, line tables, document/review, settlement, mutation recovery and return callbacks retained. Existing repeated amount is hidden on screen only when the new header exists; printing is unchanged except for header markup. The existing operational panel hierarchy is retained rather than fully restructuring to the simplified Figma fixture. Compact widths stack columns; dense tables can scroll.

## Figma evidence

12 direct design contexts and interaction reads (desktop): Owner 117:5322, 117:6484, 117:7569; Compliance 15:1124, 55:2177, 55:3747; Admin 15:1403, 55:2611, 55:4097; transaction detail 80:5753, 63:1650, 63:4092. All provided screenshots reviewed. Existing reusable UI controls retained; no temporary Figma asset URLs included. The new panels have no new static asset dependencies. Global shell/icon matching and rendered geometry not verified.

Inventory still 2188 frames; 41 CONTEXT_READ (not a claim of visual parity), 9 UNVERIFIED permissions. Route-map generated and checked.

## QA

- 76/76 targeted Node tests (four new tests included), 624/624 source syntax checks, new CSS parsed with tinycss2 without errors. Frozen Classic source and bundle hash checks passed. Release gate unit target updated by four to 1089; not a full suite result.
- Evidence: `docs/checkpoint-v20-05-evidence/`.
- No npm dependencies available locally. Next.js build, browser/Playwright, PostgreSQL, screenshot comparison, actual keyboard/focus and responsive behavior not run or visually accepted.

## Local acceptance before UAT

Install locked dependencies with `npm ci`, run `npm run build`, full Node test suite and Playwright regression. Inspect Owner/Compliance/Admin desktop in three themes, compact breakpoint transition, restricted action scope, empty/missing records, large IDR and count values, and original analytics disclosure. Inspect all transaction detail states and roles: review, correction, payment, archived, draft, handover, invoice and read-recovery. Ensure all original actions remain functional, no horizontal page overflow, and planned amount is not mistaken for settlement. Compare actual screenshots to V2.0. Remaining: global shell, Teller desktop and module-level visual polish (customer lifecycle, cash, inventory, accounting, administration and reporting); full visual acceptance and regression.
