# CP82 — RBAC architecture audit (initial)

Baseline: CP81 PostgreSQL rehearsal 19/19, run 51775025255. This is source inspection, not complete endpoint parity or production acceptance.

| Layer | Existing behavior | Required next gate |
|---|---|---|
| dynamic-permissions-v20 | Five configurable roles, three levels, four advanced actions; unknown actions denied | Preserve schema and explicit grants; no arbitrary role escalation |
| permission-storage-v20 | Tenant policy revision/history validation; changed-role session revocation | Verify stale policy and cross-tenant denial |
| permission-runtime-v20 | Explicit route classification, stored identity, record scope, original shift and independent review | Inventory all API/domain routes and test unclassified paths |
| permission-route-extension-v20 | Explicit feature routes; financial operations constrained to Teller/Manager; recovery separately scoped | Audit semantic read/write and sensitive exports before broadening |
| permission-role-boundaries-v20 | Legacy ceilings for operational review, customer creation, merge and stock count | Retain ceilings until domain and negative tests justify migration |
| permission-pg-config-v20 | Disposable local PostgreSQL simulation only; native SQL bypass blocked | Production activation explicitly out of scope until parity and isolation evidence |

## Priorities
1. Add route classification and permission boundary regression tests for accounting approval, cash settlement, handover and unknown routes; retain independent maker-checker and original shift checks.
2. Extend disposable PostgreSQL evidence for CP75–79 BANK_CLEARING, no cash movement, exact evidence and independent acknowledgment.
3. Compare UI capability projection with server route/domain authorization; no UI-only security.
4. Complete endpoint inventory and targeted negative QA before granting additional roles. No new accounting policy or final posting.

No production authorization change is approved by this audit. Full route inventory, browser smoke, BANK-specific runtime and regression remain pending.
