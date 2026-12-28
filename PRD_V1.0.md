# VALORA v1.0 — frozen release scope
Target CP114; commercial money changer management for Indonesian KUPVA BB, web and Windows, multi-tenant/branch/location, Classic/Purity/Aura. No new features before release. Existing detailed requirements remain normative: [trace matrix](docs/PRD_TRACE_DEV_0.99.99.csv) (FR-01–31, DG-01–16), [manual acceptance](docs/BETA_RC137_SINTA_ACCEPTANCE.md), [UAT](docs/UAT_EXECUTION_DEV_0.99.csv). This summary does not supersede individual rows or approve historical gaps.
## Scope
- FR01–10: authentication/MFA/recovery, accounts, company profile/licensing/bank/location, CIF/KYC, rates, stock/grades, invoice/integration settings, document types, cash, watchlist.
- FR11–17: BNS/BNB, threshold/TKM, split cash/bank payment, import, independent review, archived transactions, journal and invoices.
- FR18–29 and DG01/07/16: 14 report screens, source reconciliation, snapshots, authorized internal exports; official formats/integrations require validated policy/schema.
- FR30–31: dashboard and branch monitoring.
- DG02–15: integration identifiers, grades, archived CIF, split payments, bulk import, stock history, rate deviation, help/manual, pending cash reconciliation, import simulation, customer wizard, journal tabs and tenant context.
- VALORA extensions: shift/handover, maker-checker, dynamic RBAC/Super Admin ceilings, tenant isolation, audit, concurrency, backup/recovery, Windows lifecycle, deployment and documentation.
## Constraints
Synthetic data only until authorized. No invented financial/regulatory policy. Preserve legacy compatibility, immutable posted records, exact financial arithmetic and independent approvals. Official exports remain blocked unless approved. Demo work deferred until main product acceptance; not a substitute for production QA.
## Acceptance
See RELEASE_ACCEPTANCE_V1.0.md. CP107 reconciles every trace row against current implementation and evidence; missing mandatory functionality is remediation, not scope expansion. No claim of complete parity yet.
