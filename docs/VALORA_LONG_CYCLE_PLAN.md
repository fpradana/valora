# VALORA — Long development cycle / toward DEV 0.70

## Goal and baseline

Build a substantial cumulative release from verified DEV 0.50 (375/375 tests) and local DEV 0.51 checkpoint, instead of issuing cosmetic version bumps. Keep intermediate source checkpoints as internal recovery points; user only tests the final cumulative package once. Do not claim work done before it is implemented and verified. If time or environment limits prevent completion, deliver the actual checkpoint and explicit outstanding work.

Inputs: DEV 0.50 original ZIP, optional DEV 0.51 checkpoint ZIP, DEV 0.50 Windows QA results ZIP, PostgreSQL and scale logs, SINTA 211-page manual, `docs/SINTA_FEATURE_PARITY_DEV_0.50.csv`, `docs/UAT_MATRIX_DEV_0.50.csv`. The register has 188 steps across 31 modules: 18 AVAILABLE_SIM, 23 DIFFERENT_CONTROL, 114 PARTIAL, 33 POLICY_BLOCKED. The old status can contain stale notes; do not treat a passing test count as parity evidence.

## Execution instructions

Work autonomously through the following workstreams, in order of dependency and safety; parallelize read-only audits where possible. Do not stop after every small change for approval. Create a separate branch/checkpoint before major changes. Retain old regressions; run focused tests after each increment and full local suite before packaging. Never reuse a working DB for QA. Use only synthetic data, disposable loopback databases, no paid services or regulator connections. No real PII, credentials, document upload to outside services, destructive database changes or opening production gates. Read-only observation of manual, no claim of legal equivalence. Escalate only a genuine policy/security/data-risk blocker; skip that item and continue independent safe work.

## A. Evidence-driven parity audit (first)

- Review all 188 manual page steps and fields, compare actual React/API/domain code, database projection, tests, and QA screenshots. Record exact manual page, field/action, observed behavior, implementation status, test name and remaining gap. Distinguish technical gap, accepted alternative, policy gate, unverified evidence, or complete synthetic implementation. Preserve formal UAT status separately. Do not simply copy previous broad module notes. Prioritize 114 partial rows and 23 alternate-control rows; never unlock 33 policy-blocked rows without explicit approved policies.
- Reconcile stale statements (e.g. internal PDF/XLSX present, but official regulator formats intentionally blocked; synthetic coordinates present without verified map; credential reset for operators available while Admin-to-Admin reset remains restricted). Require evidence for each status change.
- Output a ranked backlog with acceptance criteria per affected row, exact regression links, dependencies, and a decision register for blocked items.

## B. Transactions, archive and worklist (target DEV 0.55 checkpoint)

- Manual pp.67–105 and 112–138. Audit BNS/BNB end-to-end: search/select/replace customer, representative metadata, multi-currency denominations, stock advisory, payment allocation, information and TKM demo flags, invoice, submit, approval, settlement, handover, reopen draft and archive. Make workflow errors explicit and state transitions readable. Do not silently reset split-payment allocations: if valuation changes, show previous plan only as advisory, require deliberate reallocation, and never mark paid without recorded settlement. Preserve versioning, idempotency, scope and maker/checker.
- Review queue: filters by type, date/status and scoped branch, clear review detail, approved/declined status and audit history. No new automatic AML decisions, official threshold, HPP or reversal. Archive metadata remains immutable; filter by archived dates and reason where allowed.
- Acceptance: browser/API tests for both BNS/BNB complete flow and retry/failure, stale version, denied cross-tenant/role, partial payment, multiple denominations, duplicate click, archive and review; compare cash/stock/ledger before and after. Include delayed response tests for wizard/modal regressions.

## C. Customer, administration, compliance and operational modules (target DEV 0.60 checkpoint)

- Manual pp.7–65 and 180–183. Extend safe CIF filter and summary (approved profile, dates, masked identity, documentary status, manual review status) using existing policy vocabulary; test missing profile and pending proposals, role scope, export equivalence. Review merge preview and immutable audit metadata. No auto-screening against official watchlists and no production identity storage.
- Audit company profile and account settings: identity/contact/permission metadata, synthetic bank references and location; group form fields, show validation, prevent stale updates. Operator credential reset/session revoke remain supported. Do not create privileged account escalation or MFA bypass. Recovery/MFA, real identity verification, official bank master and actual regulatory connectivity require separate decisions.
- Manual pp.32–61 and 204–211. Deepen rates, denomination lifecycle, stock movement and cash/shift reconciliation: precise location key, balances, filtering, history and drilldowns. Review low-stock definitions and monitoring statuses; distinguish operational snapshot from historical metrics. Add independent variance review only where business rules already defined. No automatic financial adjustments.
- Acceptance: matching browser/API/PG reads, expired/stale versions rejected, scoped visibility, no accidental ledger mutation, historical records unchanged after master deactivation.

## D. Reports, dashboard and analytics (target DEV 0.65 checkpoint)

- Manual pp.140–194 and 196–211. Audit 14 internal report contracts. For consolidated and recap reports, add safe drilldown to matching transaction set with validated dates and applied filter snapshot. For payment/denomination reports, drill down from aggregate dimensions without double-counting distinct transactions or mixing submitted/realized totals. Use same validated scope/filter for preview and export; maintain preview hash and immutable snapshot semantics. Improve internal PDF/CSV/XLSX layout and precision while keeping official forms locked.
- Continue DEV 0.51 currency ranking and Admin chart. Add period/branch/type filters to monitoring with actual historical data, not fabricated series; label active business days vs calendar periods and submitted vs realized volume. Use exact integer arithmetic, and test zero data, tie rank, currency split, partial payment, empty periods and tenant isolation.
- Acceptance: reconcile summary totals to drilldown rows, bound export and sort/filter inputs, verify snapshot does not silently change, test authorized and unauthorized export. Add 14-report acceptance matrix covering actual outputs and remaining policy blockers. No invented official TKT/TKM/threshold/SIPESAT/LKU/goAML definitions.

## E. Architecture, security and scale

- Profile SQL-native vs adapter using equivalent result and representative synthetic history. Prioritize report/worklist/monitoring scoped reads; preserve collation, masks, exact aggregation and date semantics. Only introduce migration when necessary, with migration/reapply/backup/restore and projection integrity test. Do not rewrite canonical financial writes in a single unattended batch; prototype relational replacement in an isolated branch with reconciliation before integration.
- Audit input validation, CSRF/origin/session lifecycle, authorization, role/tenant/branch/location boundaries, import formula injection, exported sensitive fields, audit redaction, idempotency, data limits and backup path guards. Test negative cases, concurrent settlement and rollback. No security claim without independent audit. Maintain all prior cash/stock/ledger invariants.
- Keep benchmark 10,000 drafts +120 completed transactions as comparability baseline; add a realistic mixed workload and HTTP reads/concurrency if practical in isolated QA. Record sample counts, dataset shape, P50/P95/max, result equivalence and machine configuration; do not present as production SLA.

## F. Visual and accessibility QA

- Review all 156 DEV 0.50 QA screenshots, including Admin/Manager/Owner/Teller/Compliance, 1680 and 1366 viewports, full-page capture caveats. Build screenshot-indexed findings; confirm real defects vs screenshot artifacts. Prioritize dense wizard, modals, administration, dashboards, reports, tables and mobile.
- Preserve green brand, full-header sort (44 px target and aria-sort), left-aligned KPI icons, full-width upload, right-aligned actions, dropdown caret spacing. Standardize hierarchy, typography, amount/date display, horizontal overflow, empty/error/loading states, focus and keyboard interactions. Avoid decorative redesign that disrupts working flows. Verify all actual rendering where tools available.

## G. Final cumulative release (target DEV 0.70, only if work warrants it)

- Run full local unit/HTTP tests and syntax, isolated rich seed integrity. Run full build, typecheck, browser, PostgreSQL integration, concurrency and scale when environment permits. If not available, mark NOT_RUN, not PASS. Package Windows QA runner in one cumulative source ZIP with single version source and correct health/runner version. Keep setup optional; QA uses isolated synthetic DBs. Include previous passing regressions and any new regression evidence.
- Deliver source ZIP, changelog mapped to workstreams, verified test logs, updated parity matrix, executable UAT matrix and one-page decision register. Report exact statuses, screenshots inspected, actual files changed, and residual risks. Do not invent test results or represent a target version number as work completed. Stop at a safe, reproducible checkpoint when constrained, not halfway through a financial migration.

## QA for the user

Do not require testing checkpoints unless critical to resolve a blocker. At the final release, the user should extract into a fresh folder, install npm dependencies, check version and run `RUN_PG_ALL_QA.cmd` once. Existing development database must not be used by test runner. Provide full ZIP QA results, two summaries, postgres log and scale log. UAT and security review remain separate from automated QA. Production remains locked.

## Handoff prompt for ChatGPT Work

Use these files as the base for a multi-step engineering task. Follow this plan autonomously, perform actual source changes and tests in the available environment, and deliver the most advanced verified cumulative checkpoint you can. Do not pause for ordinary design choices; if a policy blocker arises, document it and work on independent items. Do not assume access to my Windows PostgreSQL or live data. Keep work synthetic, preserve existing gates and regression coverage, and report incomplete work honestly. One final Windows QA, not QA at every intermediate version.
