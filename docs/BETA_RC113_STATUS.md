# VALORA BETA 0.1 — build 0.99.113

Cumulative reporting and branch-monitoring batch from 0.99.112. Scope: retained manual extracts 20-148/152/153/154 and 31-204/209/210. No changes to financial posting, dependency or database schema.

- Rekap transaksi SUMMARY now includes distinct BNS and BNB counts in all views and day/week/month groupings. Existing columns keep their positions. Domain and SQL-native aggregation both generate counts; SQL adapter rejects inconsistent, negative, missing or out-of-scope frequencies. Snapshot fingerprint includes new columns and rows; legacy v4 snapshot content still validates. Export reuses immutable snapshot payload; PDF generation verified. No USD equivalent calculation without a verified historical conversion basis.
- Aggregate drilldown displays creation time WIB (not settlement time), workflow, and for recap the BNS/BNB totals and period. Existing scopes and stale hash checking retained.
- Monitoring branch activity adds count of branches with transactions versus selected scope, mean submitted nominal rounded down to integer IDR (null for no data), and physical handover coverage. Branch table shows BNS/BNB counts, handover and neutral activity status. These are operational metrics, not compliance/risk grades. No new API exposure or data mutation.

Evidence: targeted cumulative beta/reporting/monitoring/release tests 149/149, including 5 new. JS syntax and JSX parse 2/2 passed. Existing browser and PostgreSQL cases extended, not executed. Target cumulative 920 unit/HTTP + 258 browser + 7 rich + 48 PostgreSQL + 16 dedicated security = 1249. Stable runtime baseline 0.99.99 (1160/1160). Full regression, semantic TS check, production build and actual browser/PG not run. Windows QA deferred until final candidate at user's request.

Remaining: direct recap row drilldown, historical USD equivalence, threshold/TKT branch metrics, other administration and operational parity acceptance, final UI/UX and deployment acceptance. Seven register rows annotated without promoting to complete. Formal UAT incomplete; source uses retained manual extracts, not the original manual PDF. Synthetic beta only, no official regulatory exports.
