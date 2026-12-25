# CP52 — targeted legacy authorization closure and local QA handoff (iterations 175–179)

Derived from CP51. Development hold; synthetic rehearsal only. Do not deploy or enable for actual financial data.

## Implementation and scope

- 175: reviewed legacy role capability projection, pricing domain and customer mutation paths; found missing explicit customer PATCH classification, Compliance rate navigation mismatch, rate UI role-only controls, and incorrect checkpoint metadata in CP51 QA wrapper.
- 176: explicit Compliance rate workspace capability when rates permission is Viewer or Editor. The existing scoped domain reads `rates` and `rates/favorites` are already permitted for Compliance; no new price-write or history access, no role impersonation. Editor can change own favorites via existing domain authorization; Viewer cannot. Revoking Rates removes the menu on the next session and policy changes invalidate prior affected sessions. Added `PATCH customers/:id` to the customer Editor rehearsal classification; existing Manager/Admin role check, synthetic flag, tenant/branch constraints, and audit still apply.
- 177: both shared workspace branches (Classic and Purity/Aura) use permission-aware rate-price editing, entry-handler guards, disabled favorite writes for Viewer, and stock read suppression where Stock is None. Legacy mode retains role behavior except buttons also respect busy state. This is source-level UI validation, not visual/browser QA.
- 178: checked Super Admin runtime denial, forged role, unclassified routes and cross-tenant customer writes. No broad operational Super Admin grant; no changes to maker-checker, account assignment, settlement, financial posting or migrations. The capability projection is deliberately an explicit allowlist rather than arbitrary role escalation.
- 179: full regression evidence, updated unit count target and `RUN_CP52_QA.cmd`/`.ps1` wrapper. New wrapper writes checkpoint=52 (CP51 wrapper had checkpoint=50); historical CP51 retained. No browser/runtime tests claimed.

## Remaining legacy and UI boundaries

| Area | Current state |
|---|---|
| Compliance Rates | Explicit grant for read workspace; legacy price mutation and history remain denied |
| Customer mutation | PATCH explicitly guarded; legacy Manager/Admin restriction remains |
| Admin Exchange | Own assigned shift and policy dependencies, as CP51 |
| Owner, Teller, other cross-role grants | No blanket new grant; existing domain restrictions still apply |
| Super Admin | MFA governance and Admin assignment only; operational activation guard remains closed |
| Other modules | Partial classification / control visibility; comprehensive endpoint and browser coverage not established |
| Accounting | Final HPP/COA/posting/reversal policy unresolved |

## Local QA handoff

1. Extract the full CP52 archive into a NEW empty folder on Windows. Do not copy real data, backups or existing `.env` files. Keep CP51 for rollback.
2. Run `RUN_CP52_QA.cmd -PreflightOnly` from a terminal opened in that folder if checking prerequisites. Node >=22.9, npm, Edge/Chromium; use local synthetic data only. No cloud resources needed.
3. Run `RUN_CP52_QA.cmd` for isolated JSON, production build, TypeScript, standard/rich and dynamic RBAC browser tests. It may install dependencies with `npm ci` if missing. Ten existing dynamic RBAC browser scenarios are retained; CP52-specific UI/browser acceptance remains a separate manual/runtime check.
4. Optional `RUN_CP52_QA.cmd -PostgreSQL` only with a disposable local PostgreSQL environment as described in CP50 runbook. Never use real data or a live database.
5. Inspect the newest `QA_CP52_RESULTS/<run-id>.zip` before sharing. It includes synthetic evidence; do not share secrets, real customer data, `.env`, or backups. If a run fails, preserve its evidence and report the failing stage; do not erase test failures.

## Additional CP52 runtime/UAT checks (not run here)

- Grant Compliance Rates Viewer; log in again, verify Rates menu/prices/favorites load, no price edit or history, favorite write disabled, no Stock request from rate page. Switch to Editor: only existing own favorite write; price edit remains unavailable. Revoke and verify menu and deep URL denial.
- Manager Rates Viewer: no edit/bulk entry, direct edit URL rejected; switch Stock None and verify rate table still usable without stock calls. Restore Editor and check unchanged legacy price validations. Repeat Classic, Purity, Aura.
- Customer PATCH: Admin or Manager Editor may change own-scope synthetic customer with audit reason, Viewer rejected; verify cross-tenant and invalid data negative tests. Teller mutation remains denied.
- Confirm governance session cannot call operational routes. Do not infer universal Super Admin coverage from governance tests.

## Release decision

Not approved for production or feature freeze. Build, TypeScript, browser, real PostgreSQL migration replay, Windows runner, formal UAT, exhaustive dynamic permission and accounting policy remain gates. Static demo, frozen assets, database schema and financial formulas unchanged.
