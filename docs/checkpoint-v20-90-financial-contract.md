# CP90 — proposed financial integrity contract
Development rehearsal only; production HOLD. This is an engineering proposal, not approved accounting policy.
Reuse CP87/88 audits. Start with cash movement only; do not bundle stock or correction execution until this slice is verified.

## Source anchors
- src/finance.mjs: financeWrite cash/movements (line 29 at CP89), existing DEPOSIT/WITHDRAW, expected_idr, nonnegative balance, reason/evidence, cash event and simulation clearing ledger.
- src/domain.mjs: governanceStockTransferDirectory/Preview/Commit (142–144), governanceReviewRejectPreview/Commit (174–175) as existing snapshot and actor patterns.
- src/permission-governance-v20.mjs: governance dispatcher; inspect only relevant route and reauthentication handlers.
- Existing CP87/88 tests and CP89 disposable runner are patterns, not files to overwrite.

## Proposed CP91 acceptance
- Add synthetic staged cash movement request and independent decision. Request must not mutate cash, stock, transactions or ledger. Explicit tenant/branch/location, positive amount, direction, expected balance, reason and evidence.
- Approval must use canonical authorized independent actor, current policy revision, fresh MFA where governance applies, immutable request snapshot, current balance and active scope. Reject self approval, stale balance, replay, foreign scope, insufficient funds, invalid amount and unauthorized role.
- Reuse existing cash mutation and simulation ledger semantics, not a new formula. Execute atomically once; retain maker and checker evidence. Reject decision has no financial effect.
- Preserve legacy role ceilings and routes; do not claim system-wide dual control while legacy direct paths exist. No real cash or bank integration. If persistence or atomicity cannot be established, stop and document.
- Test positive deposit/withdraw, rejection, stale state, replay, self approval, scope and insufficient balance, no mutation on failure, audit and ledger conservation. Add disposable PostgreSQL coverage before batch acceptance.
- No final posting, HPP/COA, partial/mixed payment or correction execution without policy approval.

## Delegation
Implement one vertical slice, targeted tests only, push with [batch-gate] when candidate ready. Add new PostgreSQL runner to batch matrix if required. CI handles full regression/build/typecheck/smoke. Do not wait for CI in premium session. Report concise commit, changed files, targeted counts and blockers.
