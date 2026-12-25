# CP49 — Iterations 160–164 (rehearsal only)

Derived from exact CP48 archive, no static demo, financial formula, or database schema change. No production activation. Do not use actual customer data.

| Iteration | Delivered | Remaining |
|---|---|---|
| 160 | Explicit report preview whitelist (14 codes), report snapshot/export, KYC document read/download, review context/amendment, underlying, representative, compliance review, administrative reference and command recovery routes. | Not a complete endpoint inventory. Existing domain roles and scopes still apply. |
| 161 | Shared client mutation guard fails closed for unknown commands, respects read-like POST and advanced actions; stale direct navigation permission rejected. KYC decision and correction controls gated on advanced flags in both edition branches. | Other forms/buttons may remain visible before server denial. No browser test. |
| 162 | Narrow Admin grant: own assigned branch/location shift open/close, own draft evidence and representative register/status. Import commit now requires Exchange Editor in addition to Imports Editor and own open shift. | Provisioning Admin location assignment remains synthetic/admin setup; cannot impersonate Teller or grant settlement. Admin shift cannot close while its own draft or submitted transaction remains. If permission is revoked mid-draft, restoration or authorized business resolution is necessary. |
| 163 | Audit Super Admin activation boundary; new tests verify rejection of normal business and command recovery routes. Retain governance-only credentials and no normal session. | Operational Super Admin remains blocked. No general grant across all legacy role checks. |
| 164 | Regression, source syntax, evidence packaging. | PostgreSQL live replay, browser/build, UAT and policy decisions still required. |

## Security design decisions

- Recovery exception intentionally remains available to authenticated regular accounts even when their feature policy is missing or permissions have been revoked. `commands/:key` exposes only opaque own actor/scope command status; `commands/:key/reconcile` may request review, not resolve it. Existing domain Admin-only, independent-review and scope checks protect the resolution queue; policy also requires Settings Viewer/Editor as appropriate. Unknown path suffixes denied.
- New explicit route classifications are permission gates in addition to, not substitutes for, domain validations. Report export/snapshot operations conservatively require Reports Editor because they are audited POST operations; underlying preview and KYC download require Viewer access and scoped record. Journal invoice ZIP requires explicit journal.export. No new permission schema keys.
- Import commit internally creates drafts. Both feature Editor grants and a uniquely owned open shift are required in rehearsal to prevent an indirect bypass. Legacy disabled-rehearsal behavior remains intact.
- Admin shift open requires canonical assigned branch and location, Cash Editor and Exchange Editor; close requires own active shift, Cash Editor, no draft from that shift, no pending submitted transaction at that location, and actual recorded balance. Scope and ledger logic unchanged. Admin may close an empty shift after Exchange permission is revoked; it cannot close another operator's shift. The UI requests a fresh me snapshot after finance writes for Admin. Assignment provisioning is not exposed as a new Admin self-assignment API.
- Draft related evidence requires canonical transaction, creator, original shift, DRAFT state and Exchange Editor. Existing domain validations for document format, integrity, version and CIF remain intact. No real KYC attachments accepted.
- Ambiguous transaction IDs, including duplicate cross-tenant IDs, deny record-based transaction access. Existing tenant/branch/location restrictions retained. SuperAdmin remains governance-only; no access to ordinary endpoints even with valid identity.

## Verification

See closure.log (9 new direct domain/decision/contract tests), initial-targeted.log (old RBAC tests), initial-full-regression.log (first complete regression; two UI source assertion failures), full-regression.log (final complete regression), syntax.log. One source regex assertion was updated to require the new advanced permission condition in addition to the prior readBlocked and status conditions; existing component key prop position was restored rather than changing its test. New test execution does not constitute live HTTP/browser verification of the new endpoints; existing full suite includes HTTP dispatch tests.

## Release gaps

1. Systematic full API inventory, compound permissions and per-action visual controls including recovery paths, review origin, session expiry and cross-tab changes. Validate direct URL, viewer read-only and stale session in browser for all three themes.
2. Explicit secure Super Admin operational authorization design, provisioning and testing; no enabling flags until all access paths are reviewed. General arbitrary-role grants are not implemented.
3. Actual PostgreSQL migration on a disposable database with fresh and repeat replay, real permission records, concurrency and session revocation; production build and browser automation with locked dependencies. No dependency installation performed in current environment.
4. Business policy still required for HPP/costing, chart of accounts, final accounting posting, and reversal; no changes to those calculations.
5. Full operational acceptance and UAT before feature freeze. No release readiness percentage implied by unit test pass rate.

### Final executed QA
- Full unit/HTTP regression: 1,376/1,376 passed, 0 failed/skipped/cancelled (Node v22.16.0).
- Syntax: 734/734 passed.
- New targeted test file: 9/9 passed.
