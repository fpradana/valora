# DEV 0.99.42 — Customer Workspace UX

Cumulative source checkpoint from 0.99.41. Synthetic sandbox only. Windows QA deferred; no release acceptance.

## Implemented
- Customer directory and detail receive scoped layout wrappers; primary registration action above filters, merge remains secondary, import CIF panel after directory instead of before results.
- Six primary filters and six advanced filters; advanced fields collapsed by default, retained visibly while draft or applied advanced values exist; reset clears filters using existing request contract. Filter feedback uses role=status. No changes to URL privacy policy, applied export filters, or access permissions.
- Directory table uses nonbreaking CIF, branch, and identity cells and horizontal row actions. Profile return is above tabs and retains existing route/guard. Identity and KYC use stacked label/value layout, mobile two-column metrics, accessible selected tab, and full beneficial-owner label.
- Existing upload, KYC approval, profile history dialog, related parties and customer-history data/financial behavior unchanged. No new backend API or schema.

## Evidence
- npm test: 524/524 pass, zero failed/skipped, log `test-results-dev9942.txt`.
- TypeScript parser syntax: 87/87 JSX/TS/TSX files, not a build/typecheck; log `syntax-results-dev9942.txt`.
- Chromium actual CSS on representative markup: 30 customer fixtures (directory, advanced, KYC, identity, history x six viewports); 24 journal regression and six shared UI regression fixtures. All pass after fixing conflicting 36px table action rule and uneven filter grid. Logs `visual-fixture-dev9942.txt`, `visual-journal-regression-dev9942.txt`, `visual-shared-regression-dev9942.txt`. Reproduce using scripts/visual-customer9942.py. These fixtures do not mount React components or exercise API integration; KYC attachment form and import panel are representative, not full UI.
- New prepared browser scenario DEV9942: advanced filter visibility, private filter exclusion from URL, reset, profile/tab/return and no mutation. Not run. Cumulative application target 784 = 524 local + 211 browser + 7 rich + 42 PG. No new unit tests; no removal of prior tests.

## Remaining
Production build, browser, PG concurrency, formal UAT and independent security audit not verified. Mobile wide tables remain horizontally scrollable. Advanced values remain visible until cleared/applied or reset; import remains on the same directory route; specialized registration/KYC dialogs and upload workflow not redesigned in this increment. No dependency, API, database, financial-engine or permission changes. Next priority: inventory/cash operational workspace and consolidation of legacy CSS.
