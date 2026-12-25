# DEV 0.77 — SQL monitoring aggregation, API boundary and shared dialog accessibility
Cumulative checkpoint from 0.76; last verified Windows baseline 0.50. SIMULATION_ONLY. No new dependencies or migrations.

## Implemented
- Historical branch monitoring: aggregate canonical JSONB transaction rows in PostgreSQL by business date and branch, with tenant, allowed branches, location (when assigned), date, direction and eligible workflow predicates. Sum numeric values in SQL, return decimal strings, combine grouped totals using BigInt. Calendar, branch order, zero rows and access semantics reused from domain. No raw transaction details or individual payment legs returned by aggregate query; no write changes. The query-double tests output parity and very large integer values, not PostgreSQL syntax or runtime performance. Actual PG test added against populated data plus existing zero-day test; NOT_RUN. This is SQL aggregation for monitoring only, not all reports or typed relational canonical storage.
- API rejects unsupported methods (405 with Allow header) and malformed loopback host port (403 rather than 500); JSON responses include a restrictive Content-Security-Policy. Existing same-origin behavior and session controls retained. No claim of complete security audit.
- Shared dialog focuses labelled heading at opening, larger 44px close and pagination controls, visible focus styling, responsive pagination and filter grids. Existing delayed-refresh modal test now asserts initial focus. Browser QA and mobile visual inspection NOT_RUN. No change to operation lock or financial workflow.

## Evidence
259/259 Node tests PASS; 8/8 JSX parse; Node syntax checks for PG and browser scripts; rich seed 102 transactions / 44 shifts / 97 ledger entries / debit & credit each 462798500. 2 new local tests; 1 new PG test prepared, 1 existing browser scenario extended. 193 UAT scenarios, NOT_RUN. Formal feature parity unchanged. Source zip is a development checkpoint, not release for Windows QA or production.

## Outstanding
Broader SQL aggregation for reporting, canonical relational writes, PostgreSQL HTTP load test, full security audit, full field-by-field SINTA verification, complete invoice policy, representative/KYC lifecycle, master/company administration, report field mapping, visual finalization and accessibility across actual browsers. No production gate or policy opened. Build, full TypeScript, browser and PostgreSQL execution not available in this environment.
