# DEV 0.99.22 — Tab Read Scope: Administration, Compliance and Reports

Simulation only. Exact baseline DEV 0.99.21 ZIP. User deferred Windows QA; last fully verified baseline DEV 0.99.5 (526/526).

## Implemented
- Admin document catalogue supplemental GET only when documents tab is selected (including deep-link restore, tab navigation, reload). Keep existing admin workspace summary and references for metrics/forms.
- Compliance policy/rules tab no longer fetches the customer directory. Screening, cases and watchlist retain customer directory because the existing forms use CIF choices or derive branch options from it. No changes to scope, eligibility or decisions.
- Report catalog, snapshots, branch and location references are fetched concurrently rather than serially. All remain needed by the shared report workspace; changing report type does not refetch the common catalogue/history. Report preview, snapshot creation, and export remain explicit. Clear parent restored snapshot reference when choosing a different report.
- Customer detail first reads the authorized customer record. Only KYC tab additionally requests the KYC profile; identity/history no longer fetch it. Existing automatically loaded customer history is unchanged.
- No new endpoints, dependencies, migration, or write/financial engine changes. All existing authorization contracts preserved. Supplemental reads fail rather than being converted into empty arrays.

## Evidence
- 433/433 Node tests PASS (427 existing + 6 new), zero skips/fails. New unit tests verify tab plans, error propagation, parallel report reads and scoped customer-first dependency order. These do not establish actual browser timings.
- 73 app parser syntax checks PASS; new module and browser/release runner node syntax checked. Not a TypeScript typecheck or production build.
- Two additional browser regression scenarios prepared: document catalogue only on documents tab (including Back); rules tab avoids CIF directory and screening reloads it on entry. NOT_RUN. Target cumulative 666 = 433 local + 184 browser + 7 rich + 42 PG.

## Remaining gaps
Existing admin/compliance workspace endpoints still return complete scoped collections to support current KPI and forms. Compliance watchlist branch list still derived from customers; directory paging and independent branch lookup require further contract changes. Report references still fetched as a group on entry; no automatic financial preview. LegalBank and history components retain their own loading lifecycle. Native router transitions, per-route component/data ownership, global dirty guard, abort/cancellation, and full list state audit remain pending. Actual Next.js build, browser, PostgreSQL including migration 0017, formal UAT, security, SINTA parity and business decision gates remain open. No production use.
