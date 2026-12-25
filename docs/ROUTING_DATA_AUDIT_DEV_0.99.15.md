# DEV 0.99.15 — Routing & data entry audit (source-based)

Baseline DEV 0.99.14; user screenshot shows step Nasabah using empty `matches` before searching. Root app/page.tsx previously mounted a single shell; `page` and wizard `step` were React state. All 17 capability menus and main nested sections reviewed in valora.jsx, operations.jsx, finance.jsx, operations18.jsx, compliance.jsx, underlying.jsx, product10.jsx, product11.jsx and existing API contracts. This is source review, not full browser re-execution or independent SINTA parity sign-off.

## URL contract

All routes begin `/workspace/`. Root `/` aliases dashboard after auth. The Next catch-all page hosts the existing workspace shell; history updates are client-side; actual refresh, direct link and browser back/forward reconstruct route via authenticated GETs. No transactions created from URL. Only opaque synthetic IDs in paths; no names, password, search terms, identity fields or file content stored in URL or browser storage. Server scope and role checks are unchanged. Unauthorized/malformed links show recovery; invalid future wizard step clamps to first incomplete persisted step. Non-draft deep link resolves to transaction detail. Explicit logout returns dashboard route. Filters, unsaved values, modal state, file inputs, snapshot preview and reviewer queue origin are not yet URL persisted. Browser back/forward reloads the page; unsaved wizard fields are warned on actual unload. Browser/Next integration must be verified; do not equate route-parser tests with runtime navigation tests.

| Menu | Main route suffix | Entry data and findings |
|---|---|---|
| Dashboard | dashboard | GET dashboard, analytics, role; already automatic. |
| Exchange | exchange; exchange/draft/:id/{nasabah,rincian-valas,pembayaran,informasi-dokumen,konfirmasi} | GET draft list on entry. Existing draft via GET by ID. Customer picker default active scoped paginated result, explicit filter/reset. Registered representative directory default when presence requires it. Rates refreshed entering line step; subsequent steps use persisted server response. New draft requires explicit POST. Stock advisory remains explicit informational dialog. |
| Import | imports | GET existing batches. New import preview requires selected file and consent; intentionally no automatic upload/confirmation. Selected batch ID not routed yet. |
| Journal | journal; journal/archives; journal/:id/detail; journal/:id/invoice | GET directory, transaction detail and invoice. Customer history now auto-loads; underlying metadata auto-loads, content preview remains explicit audited operation. Applied filters and page not persisted in URL. |
| Rates | rates; rates/board | GET rates & favorites; manager/admin history auto-loads first page; filter remains explicit. |
| Stock | stock/{position,opening,count,transfer,history} | GET stock, transfers and history on entry and tab change. Opening options and physical count snapshot still explicit workflow actions; auto default directory/snapshot separation next. Opening tab role restricted. |
| Cash | cash/{position,movements,shifts,reconciliation,pending} | GET balances, shifts, movements, reconciliations, pending; tab history effect already scoped/paged. Tab change refreshes main dataset. |
| Accounting | accounting | GET entries and corrections; detail/edit modal remains contextual. |
| Customers | customers; customers/:id/{kyc,identity,history} | GET scoped directory with server pagination; profile and KYC GET per entry/tab; transaction history loads without click. CIF import preview remains explicit. |
| Review | review | GET worklist on entry; detail/invoice routes; in-memory review return context maintained until reload. Need dedicated review detail route/origin and filter restoration. |
| KYC review | kyc-review | GET worklist; compare/review modal still contextual; selected request not deep-linked. |
| Compliance | compliance/{screenings,watchlist,cases,rules} | GET workspace and scoped customers on entry/tab change. Screening context remains explicit read-only detail; selected screening/case not deep-linked. |
| Reports | reports/:CODE | GET authorized catalog, snapshots, branch/location references on entry. Selected code in URL; unauthorized code recovery. Underlying directory auto-loads; general report preview remains explicit to respect required filter periods/definition and operator intent. No automatic snapshot/export. |
| Audit | audit | GET first page on entry; scoped search/paging already available; filter and paging URL pending. |
| Monitoring | monitoring | GET current scoped branches. Historical activity requires explicit valid period; no fabricated empty or default reporting period. |
| Settings | settings/{accounts,org,master,config,invoice,documents,legal} | GET workspace and catalog on entry/tab change; administration history existing auto-read. Mutations remain explicit. |
| Help | help | Static contextual content, no fetch required. |

## Remaining scope and release gate
- First phase of migration, not complete Next segment-per-component refactor. Shared shell preserved for regression compatibility; Next actual build, browser runtime, back/forward and refresh NOT_RUN here.
- Follow-up: dedicated route for review context, import batch, report snapshot, compliance case, KYC request, stock count, and other durable entities; deep links for actual task views, not every confirmation modal or transient state. Preserve filters via non-sensitive query parameters where appropriate; design unsaved-change guard beyond wizard (including sidebar) and handle stale/racing requests systematically.
- Audit default list states: separate initial loading, true empty, no matching filter, error/retry, and authorization. Remaining stock count history, opening options and optional previews need further inspection and browser validation. No automatic financial POST/PATCH or audited document content read on entry.
- Migration 0017 retained, PG actual pending since DEV 0.99.11. Latest full Windows PASS is DEV 0.99.5. D-01–D-20, formal UAT, independent security audit and parity remain open. Synthetic only.
