# VALORA BETA 0.1 RC Preparation 7 — Customer Monitoring
Build 0.99.109; cumulative baseline 0.99.108. Synthetic closed-beta only.

## Implemented
- Optional monitoring for Admin, Manager, Compliance: categorical screening, risk, PEP, and document review flag, scoped to tenant/branch. Teller and Owner are not granted access. Existing Compliance-only case detail access is unchanged. This is an intentional synthetic-data access decision; production permission acceptance remains outstanding.
- Latest decided screening by creation timestamp (ties deterministically resolved by record ID); pending screening sets status PENDING but does not supply decided risk/PEP. No result is explicitly NOT_RECORDED. No eligibility verdict is generated.
- Monitoring summary on applied filtered set; hide/show and reset, including previously omitted archive parameters in UI query. Filters are not serialized into navigation URLs. Refresh/detail-return can lose private criteria by design.
- Export filters agree with directory results; five-column export remains unchanged, without screening case details or additional identity/contact fields.
- Native PostgreSQL scoped SQL fallback loads only categorical metadata for selected customer IDs and reuses domain filters. The default read path is unchanged. The opt-in path has not been benchmarked on actual PostgreSQL.

## QA
141/141 targeted unit/domain/HTTP-related regression cases passed, including six new monitoring cases and mocked SQL parity. JSX syntax parsing 2/2 and node syntax checks passed. Browser case and real PostgreSQL integration case added but not executed. Full cumulative suite, production build, TypeScript, browser, actual PostgreSQL and hosted acceptance not run. Cumulative targets: unit 900, browser 255, rich 7, PG 48, dedicated security 16 = 1226. Last verified full-stack baseline remains 0.99.99 (1160/1160 as reported earlier). No database migration added.

## SINTA trace
04-019, 04-025, 04-028, 04-030 annotations updated based on retained manual extracts (not original PDF). All 188 rows retained. No acceptance statuses promoted. Formal UAT remains unperformed. Eligibility, comprehensive profile fields/registration, expanded export, merge-value selection, worklist review and transaction recap gaps remain under review. No claim of feature parity or readiness to deploy. Windows QA deferred per user until complete candidate.
