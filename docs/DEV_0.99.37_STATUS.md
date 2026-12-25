# DEV 0.99.37 — Transaction Detail & Journal Return Context

## Scope
- Cumulative source from final DEV 0.99.36. Extract transaction detail and invoice presentation into `app/components/transaction-workspace.jsx`; existing role checks, forms, underlying panel, KYC context, settlement, correction, invoice PDF and print callbacks remain in use. API client and mutation contract unchanged.
- Journal detail and invoice URLs retain applied allowlisted filters, sorting, pagination and archive origin (`list=archives`). The return action fetches the current list and restores the controls. Review detail/nota retain their separate review route and prior review-return behavior. A direct journal detail URL without context returns to the default journal. The archive marker is navigation context, not authorization.
- Private free-text search and any page derived from it are excluded from journal detail URLs; an explicit return from detail restores only portable state. Review retains its previous in-memory search until refresh. Duplicate and invalid parameters are discarded.
- Detail reads now check requested transaction ID, basic shape, version and integer string amounts before display. Invoice reads validate issued number, direction, total, line and currency summaries' shape, allocation/remainder arithmetic, and status shape. These are client-side format checks, not an independent financial reconciliation. The server remains authoritative. Error leaves previous view intact on normal transition; direct-link failures use existing workspace recovery.
- Workspace orchestration stays in `valora.jsx`; size 54,738 -> 46,983 bytes (-14.17%); new component 9,800 bytes. This is source size only, not bundle or performance evidence.

## Verification
- Local npm test 524/524, no failures/cancellations/skips. Six new tests cover journal/archives detail and invoice context, malformed/private parameters, defaults, actual seeded transaction/invoice projections, scope and no mutation, malformed responses and unavailable draft invoice.
- Application syntax 87/87; targeted TypeScript unresolved identifier check passed for changed UI modules (not full typecheck). Browser script syntax passed. One new Playwright scenario prepared for detail/nota refresh, return to journal and archive and GET-only behavior; not executed.
- Cumulative QA target 779 (524 local, 206 browser, 7 rich, 42 PostgreSQL); 255 deferred. Last full Windows baseline DEV 0.99.5 (526/526).
- No dependency, schema, API, financial engine or server authorization changes.

## Remaining limitations
- Native Next.js navigation and actual route-owned data/components remain pending; current workspace History API unchanged. No browser-level verification of return context, print/PDF, or financial actions after extraction. No new mutation recovery for transaction details; existing mutation/refresh limitation remains. Invoice matching uses issued number/direction/total because endpoint does not return transaction ID. This does not establish atomic consistency across separate reads.
- Customer-history links still enter journal context rather than preserving customer return path. Private filter text is not restored on explicit journal return. Existing server-side pagination and access controls are retained.
- Production Next.js build, full typecheck, browser, PostgreSQL, formal UAT and independent security audit not run. Next priority: consolidated navigation/component architecture, visual system and source-based PRD/SINTA re-audit; cumulative integration QA required before release acceptance.
