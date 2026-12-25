# Policy decision register — DEV 0.74

All entries below remain OPEN/BLOCKED. No production policy is implicitly approved by a synthetic test or a manual screenshot. Continue safe technical tasks without activating these capabilities.

| Decision | Existing safe control | Required approval/evidence |
|---|---|---|
| Official regulator thresholds, TKT/TKM, risk, EDD and compliance labels | Synthetic manual indicators only; no official rule engine | Signed policy, current regulator specifications, compliance owner and verification fixtures |
| Official screening/watchlists and identities | Synthetic metadata, no live DTTOT/DPPPSPM or PEP feeds | Lawful access, approved matching rules, privacy review, compliance verification |
| Official SIPESAT/LKU/goAML submissions | Internal synthetic preview/export only | Approved official schema and channels, credential custody, validation, independent sign-off |
| HPP/accounting/final journal and reversal | Existing immutable history and financial guards | Approved accounting rules, reversal/adjustment controls, maker-checker and reconciliation acceptance |
| Cash and stock adjustments | Record variances; no automatic correction | Authorization matrix, evidence and approved accounting impact |
| CIF merge semantics | Compare, archive source and retain history | Decide whether selected fields and references may be moved; data-protection and audit approval |
| Production bank/company data, map and licensing | Synthetic metadata, no official verification | Valid legal source and approved provider/data retention |
| Invoice counter/pattern | Existing stable identifier scheme | Approved uniqueness/numbering policy and migration strategy |
| MFA/recovery/Admin privilege | Existing operator reset/revoke and role boundary | Approved recovery, MFA and privilege escalation policy with security review |
| Real PII/production deployment | SIMULATION_ONLY | Independent security assessment, approved retention, UAT, production authorization |

Canonical DB migration is a technical backlog item, not authorization to change financial policy. Prototype in isolation, reconcile counts and amounts, test rollback and concurrency, require migration evidence before switching canonical writes. Formal parity and UAT remain separate.

DEV73 local decisions: maker withdrawal retains immutable proposal history and never changes approved profile. Account state precondition is optional for legacy API clients. Same-origin Fetch Metadata enforcement covers browser writes, not a substitute for production CSRF/TLS policy.

DEV74 local decisions: synthetic receiver registry is append-only event scoped to exact CIF and teller location; no official authority, global identity master, or automatic use. Approved KYC history reconstructed from approved requests only, without raw identity reference. Cash variance review is informational and append-only; legacy snapshots lacking attribution are not reviewable. No automatic adjustment.

DEV75: recount is a new observation linked by event; reviewer cannot record requested recount, original remains immutable, new variance must follow independent review. No correction or ledger entry. Workflow filter covers only report-eligible SUBMITTED and FINANCIAL_REVIEW, not reversal or regulatory policy.

DEV76: display name edit is not an identity or credential change. Admin accounts remain protected. Operator username, role, assignments, credentials and sessions remain unchanged. Location filter requires a resolved branch and location within scope; receipt is a bounded case-insensitive ASCII substring, not identity search. Analytical views only; nontransaction case/rate/CIF reports reject location and/or receipt where not applicable. No official report schema changed.

## DEV77
- Monitoring aggregates canonical JSONB records in SQL; relational projections and write architecture remain unchanged pending migration and reconciliation proof. No performance claim until actual PG/HTTP benchmarks.
- Keep native browser dialog semantics; initial heading focus and larger targets require actual browser verification. No new security or financial policy opened.

DEV78: rekap analitik supports daily (default), Monday-start calendar weeks and calendar months. Filter dates apply before grouping; partial weeks/months never include out-of-period transactions. Existing preview hash for unmodified filters preserved; snapshots remain immutable. SQL preview is aggregated on canonical records, drilldown and write paths retain domain semantics. Official schema and policy unchanged.

DEV79: read-only shadow check of existing document_types typed projection. Preserve canonical order metadata; exact canonical UTC millisecond timestamp; fail on unknown fields or missing/extra rows. No write cutover, no auto-repair, no schema changes. Origin filter is not SINTA legal document category classification.

DEV80: latest 20 template versions read-only; no rollback action. Master shadow covers three existing typed tables; no canonical cutover or automatic repair.

DEV81: ALL Analitik adds raw exact volume per line, maker ID and WIB draft creation timestamp (not submission/approval/settlement). No full customer names or legal identities added. Legacy v2/v3 unchanged; existing stored snapshots remain immutable; old live analytic preview hashes invalidate. PDF uses A2 landscape for 16–18 columns, A3 otherwise. No official schema change.

DEV82: only maker can deactivate/reactivate a registration suggestion in owned active draft and exact CIF/location. Default directory hides inactive; management view shows both. No change to existing draft/transaction, no identity clearance or global directory. Admin history last 50 events stores changed field names only; older records have unknown field changes. Reject unsupported legal/bank write fields.

## DEV83 navigation and pagination
Use a 900px breakpoint matching existing CSS. Modal mobile navigation does not change permissions. Empty remote pages retain explicit recovery navigation; server pagination is unchanged. Component fixture PASS, actual application QA pending.
