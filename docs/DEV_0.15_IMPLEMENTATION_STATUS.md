# VALORA DEV 0.15 — Enterprise Reporting & Visual Refinement
Baseline: exact DEV14 source ZIP and Windows QA 2026-12-05T09-19-49-772Z; PG integration 10/10 and all lifecycle stages pass. 148 backend, 125 browser PG. Browser JSON separate not provided. Owner report screenshot examined.

| Area | Actual delta / evidence | Remaining gap |
|---|---|---|
| 14 reports | Opt-in ANALYTIC v4 (default UI), metrics and scope, valid status filters, date boundary correction, LKU effective year; 5 report tests pass | official schema, HPP, policy, dedicated drilldowns, historical balance reconstruction |
| Snapshots | Required matching preview hash v4; stale data refused; immutable prior snapshots; legacy compatible | formal UAT; not digital signature |
| PDF | Native landscape report PDF from permission-checked audited export, 500 rows/15 cols; repeated headers, literal escaping, tested and sample rendered | WinAnsi only; no official PDF format; browser download pending |
| UI | Searchable catalog, filter grid, action alignment, metrics, export controls, focus, mobile layout | actual browser render pending; no full application redesign |
| PostgreSQL | Store/invariants unchanged; 30 warm sequential reads via adapter on isolated rich QA DB; pre/post integrity | benchmark NOT_RUN; no SQL-only query or canonical migration |
| QA | 154/154 local backend; 7/7 JSX parse; 126 browser checks prepared, 10 PG checks retained | Next build/typecheck/browser/PG NOT_RUN |
| Parity | 188-row register reviewed, reporting rows updated, all status counts retained | formal 0/188; no new field-by-field manual audit |

Financial engine, KYC, master data, inventory unchanged. No new dependency, migration, regulator endpoint, or production gate. D-01–D-20 open; synthetic only. No paid services.
