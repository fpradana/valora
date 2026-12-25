# DEV 0.5 change & gate register

| Scope | Implementation | Verification | Remaining |
|---|---|---|---|
| QA NAV-55 | app-specific visible error marker, wait idle, heading | code syntax; previous QA 55 identical assertion failures | Windows browser rerun, no claimed false-positive closure |
| 404 | favicon ICO + URL/status/method on HTTP >=400 | artifact exists | original 404 URL unknown; actual endpoint/browser check |
| QA-001 / V03-001 | preserved prior fix | full backend suite 83/83 | browser rerun |
| FR-14 / DG-06 / BL-05 | CSV and first XLSX sheet, 500 rows/1MB, group preview/commit/dedupe/retry, existing CIF, current master | CSV parser/normalized sheet/domain unit tests; seed | actual XLSX parser and browser, official SINTA template, history/exception/new CIF path |
| D-13 | import valid group creates review-required draft atomically; no financial side effects | group atomicity, isolation, duplicate, revalidation, review gate tests | sign-off posting/identity/threshold policies |
| FR-20–29 / DG-01 | 14 catalog definitions with internal data previews and per-role restrictions | catalog union, owner, AML, aggregation, date checks | full individual report contracts, official formats, LKU saldo, XML/submit/ack |
| Reports snapshots | immutable persisted filtered snapshot, authorized CSV export and audit | snapshot, export and scope tests | report approval, corrections, validation, retention |
| Admin | user create/deactivate/reactivate, hash and revoke, branch/loket, rate/grade, distinct identifiers | RBAC, credentials, scope and zero-balance tests | role reassignment/custom permissions, maker-checker admin, templates, lifecycle |
| Database | 29 typed projections (17 prior +12); KYC collection check corrected; org metadata | codec and projection unit; integration 3 SKIP | actual PostgreSQL migrate/backfill, constraints, RLS, canonical schema |
| Visual | import cards/preview, report cards/filter/history, admin tabs, dashboard bars from actual values, consistent version | JSX syntax only | Next build, screenshots and full V1.6 pixel/UX review |

No changes to simulation release gate. All D-01–D-20 open. No regulator output or actual financial operations. No Figma/Codex/Work calls, no paid service. New source uses library read-excel-file browser API; registry inaccessible during build environment, actual parser and compilation not tested. Previous DEV 0.4 QA ZIP available, latest source increment not yet Windows verified. No claims that all SINTA features are complete.
