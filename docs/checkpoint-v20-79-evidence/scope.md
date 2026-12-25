# CP75–79 consolidated release candidate — development hold

Base: exact user-supplied CP74(1) archive, SHA-256 in source-delta.json.
One final full-source package, not five independent release artifacts.

- CP75: dedicated Super Admin own-shift maker now accepts a fully allocated single BANK leg after independent approval, with null cash fields and synthetic reference SIM-BANK:<code>. Uses the existing settlement clearing implementation; BNS/BNB physical handover and independent Manager operational acknowledgment continue to apply. BANK does not mutate cash, and the journal remains PENDING_POLICY. This is not a bank integration or a final accounting rule.
- CP76: explicit Manager-only operational acknowledgment routes at the shared rehearsal role boundary. Accounting Viewer can read the Manager queue; accounting Editor plus accounting.approve remains required for independent mutation. No role impersonation; server remains authoritative. Shared governance/accounting UI distinguishes CASH and BANK; no theme or static-demo assets edited.
- CP77: shared evidence validator checks payment scope, actual maker actor, event, leg/method, amount, timestamp, exact single balanced simulation clearing entry, CASH arithmetic, and BANK cash-field absence and synthetic reference before handover and acknowledgment. Existing snapshot/reauth/shift/approval constraints retained.
- CP78: targeted domain/HTTP lifecycle and negative coverage, including corrupted clearing/receipt, stale context, replay, unauthorized role and denied confirmation, plus complete existing regression. Initial targeted test incorrectly treated a mutation-only client guard as a GET guard; removed that invalid expectation while retaining server GET and client mutation checks. Raw initial log retained. Final suite passed.
- CP79: consolidated validation, source fingerprint, base archive comparison and full-source packaging. No original source files removed. No migrations, static demo assets, theme definitions or financial formulas changed.

Actual tests: targeted 29/29; full regression 1534/1534 across 288 test files; zero failed/cancelled/skipped. Both include the HTTP governance test exercising CASH and BANK with MFA. JS syntax 646/646; 187 JSX/TS files not parsed (TypeScript unavailable in this environment). No production build/typecheck, PostgreSQL, browser, Windows, or manual QA. Existing CP74 runners are retained, not a new validated PostgreSQL BANK scenario.

Reproduce (Node runtime used: v24.24.0):
  node --test --test-reporter=tap tests/v20-bank-rehearsal75.test.mjs tests/v20-permission-coverage74.test.mjs tests/v20-governance-settlement71.test.mjs tests/v20-operational-reconciliation72.test.mjs tests/v20-permission-governance45.test.mjs
  node --test --test-reporter=tap --test-concurrency=8 tests/*.test.mjs
  node scripts/qa-security-json9991.mjs <disposable-evidence-directory>

Limits: single synthetic SELF customer/denomination/payment leg; no partial or mixed settlement; no real payment verification, final journal posting, HPP, or production activation. Full cross-module Dynamic RBAC and Super Admin operational parity remain incomplete.

Dedicated security JSON rehearsal: 12/12 actual HTTP scenarios passed, cleanup PASS, exit code 0. This existing runner does not certify PostgreSQL or browser security.
