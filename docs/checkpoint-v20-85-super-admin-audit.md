# CP85 — Initial Super Admin operational inventory

Base CP84 e7373d89cb7a515f91ad8f5dc9bc2d0575871f90, baseline CI 51785847234 PASS. Inventory inspected in permission-governance-v20.mjs and permission-oversight-v20.mjs; not a complete domain or UI parity audit.

| Family | Dedicated governance surface | Gap to investigate |
|---|---|---|
| Policy | policy, history, preview, revision commit | Remaining indirect and record-specific RBAC |
| Oversight | tenant aggregate read-only overview | Scoped operational detail, no blanket access |
| Accounts | session directory/revocation, Admin assignment | Account lifecycle and master data safety |
| Rates/customers | directory and preview/commit | Creation/status and other master workflows not established by this inventory |
| Inventory/cash | balance directory, stock minimum preview/commit | Physical adjustments, transfers and cash movements lack dedicated governance endpoints |
| Operator | own assignment and shift preview/commit | Preserve own shift and canonical identity |
| Maker/review | own synthetic maker and independent review | Multi-line/multi-leg and broader lifecycle not established; no new financial policy |

## Implementation order
CP86: inspect master data domain contracts; select one nonfinancial scoped workflow with preview, revision, MFA, audit and negative tests. CP87: inspect inventory/cash invariants before any write expansion. CP88: inspect transaction lifecycle and select only existing-policy operations. CP89: targeted runtime and consolidated regression. Preserve role ceilings, tenant isolation, independent approval, static demo and all themes. Production activation remains HOLD.

Do not treat absence of a dedicated governance endpoint as evidence that a legacy endpoint is safe to grant. No authorization or business logic changes in this initial audit.
