# DEV 0.99.79 — Administration & Compliance Workspace Polish

Baseline: DEV 0.99.78. Last actual Windows full-stack baseline: DEV 0.99.73, 999/999. This release has not yet been verified end-to-end.

## Changes
- Administration: compact four-metric governance band; live filtered counts for users, branches and locations separately, currency denomination/grade and document types. The same filtered arrays feed the counts and table rows. Existing query matching and role/status/origin filters preserved.
- User action dialogs: display selected username, role and scope before name, assignment, password reset or account status changes. Do not display password or credential data. Existing session revocation warning retained.
- Compliance and KYC: matching governance bands; decision dialogs identify selected CIF, merge target/source where available, type and record reference. Maker-checker, existing validation, required reasons and expected version controls remain unchanged.
- Audit: show applied query and returned total when known; distinguish unapplied typed query from applied results. Toolbar responsive, minimum 44px controls. No query/API changes.
- Responsive styles, wrapping long labels, wrapped row actions. Existing legal, bank and invoice flows retained; no new functionality implied.

## Verification
- Node regression: 741/741 passed, zero failed/cancelled/skipped/todo (6 new cases). Version and release gate unit target verified against actual log.
- Syntax parsing: 7/7 changed JSX/MJS files, using TypeScript parser (not full typecheck).
- Chromium representative fixtures: 78/78 (7 administration + 5 compliance/KYC + 1 audit states, each at 375/600/768/900/1366/1680px). Checks for overflow, control height, select padding, metric bands, context wrapping. Synthetic fixture markup uses actual CSS; not a rendered Next.js application. Dialog text logic tested in Node, not visual end-to-end dialogs.
- Full-stack build, browser, PostgreSQL and formal UAT pending. Automated target 741+239+7+42=1029. No old tests removed. No dependency/API/financial engine/database schema/role authorization changes.

Next: final visual/accessibility consolidation, then cumulative Windows QA. Do not claim regulatory or production acceptance.
