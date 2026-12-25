# CP82–84 Dynamic RBAC audit

The audit followed `app/api/v1/[...path]/route.ts` into `src/api.mjs`, the exact method/path classifiers, server permission and scope checks, and the shared workspace capability and mutation guards. The BANK governance endpoints use their own authenticated dispatcher. They require canonical Super Admin identity, an active own shift, a current preview and fresh MFA for writes. The ordinary API still uses the role and policy of the authenticated operational account.

A static pass over `api`, `call`, `useScopedRead` and `readScopedData` in `app` recovered 79 operational method/path candidates. Three needed manual resolution. The `review-context` cache key calls `GET customers/:id` through its loader, the calendar concatenation appends a query to `GET analytics/calendar`, and the report selector uses one of 14 classified preview codes. Each recovered candidate resolved to a classified operational route. Indirect paths, conditional method arguments and per-record permissions require separate review.

| Route family | Checked behavior |
| --- | --- |
| Auth, demo and governance | API dispatch handles authentication, binding, health, `me` and `permissions/me` ahead of the operational allowlist. Governance remains opt-in in simulation, with a separately scoped session. PostgreSQL rehearsal blocks native SQL. |
| Transactions, journal, review | Ordinary drafts retain the maker and original-shift restrictions. Settlement, cancel and handover use Cash Editor and retain Teller/Manager ceilings and record scope. Review requires advanced permission, an independent maker and a scoped record. Journal exports keep their special permission checks. Unknown methods, extra path segments and unclassified routes fail closed. |
| Accounting and BANK | Manager Accounting Viewer can read the operational queue. Acknowledgment requires Accounting Editor and `accounting.approve`, in-scope evidence and an independent maker. Classic now mounts the same queue as Purity and Aura. The mutation guard and the queue's `can_review` both apply. |
| Cash and stock | Cash movement, stock adjustments, transfer dispatch and transfer receipt already require Manager/Admin in the domain. The rehearsal server and client now share those exact ceilings even when an incompatible role receives Editor. Existing location, balance, reservation and transfer maker/checker checks remain authoritative. Stock count reads, recording and review retain their separate CP74 rules. |
| Rates, customers, KYC and imports | Personal rate favorites and price edits use different ceilings. Customer registration, CIF merge and Admin editors retain their existing requirements. KYC decisions use scoped records and independent review. Transaction import commit requires import access and draft-creation authorization. |
| Reports, compliance, settings, recovery and feedback | These have explicit method/path entries. Handler-level role restrictions and resource checks are still required. In particular, report snapshot exports are POST operations, and opaque command recovery relies on ownership and scope in the domain. |

## Remaining coverage

- A complete matrix for dynamically constructed endpoints and every role, permission level and record scope is pending. Some Classic and shared cash/stock controls still expose legacy role-based buttons to Viewers. The client mutation guard and server deny the commands. Browser validation of all three editions is deferred.
- Review individual export, settings, compliance, import and recovery paths before any broader permission grant. The batch makes no new grants or changes to the database schema, financial formulas, or release configuration.
- The BANK rehearsal uses synthetic references and exercises dispatcher requests with cookies, session binding and PostgreSQL persistence. It covers persisted simulation clearing evidence and physical stock movement, with the journal remaining `PENDING_POLICY`.
