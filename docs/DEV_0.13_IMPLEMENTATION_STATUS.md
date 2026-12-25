# DEV 0.13 — PostgreSQL First & Journal Deepening

Baseline: exact DEV12 ZIP; Windows QA 2026-12-05T08-38-15-362Z: 136 backend, 123/124 browser, build/typecheck PASS. PG user SUMMARY.json and postgres.log: 8/8 integration, 5/5 lifecycle. DEV13 local 144/144 backend, 7/7 JSX transpile, MJS syntax PASS. Browser 125 prepared (118 standard + 7 rich), actual Windows browser/build/typecheck NOT_RUN; no local PostgreSQL or npm dependencies available.

| Scope | Change | Evidence / boundary |
|---|---|---|
| Setup | Local random named DB, dedicated role, private env, no overwrite | Source syntax only; Windows script and PG role lifecycle pending |
| Import | Backup before transfer, exclusive JSON writer lock, normalized hash, collections, accounts preserved, sessions revoked, reject non-pristine | Six local tests including mode/URL guards; real PG readback pending |
| Backup/restore | Logical checked state to new database only | New PG runner stage prepared; native PG backup/restore not run |
| Full-stack | Separate disposable standard/rich DBs, existing browser suite, health asserts PG | Prepared, NOT_RUN; integration separate |
| Journal | Server-side pagination/sort and summary of all scoped filtered rows, exports ignore page/limit/summary | Two new tests PASS, JSX syntax; actual browser not run; still canonical state read, not SQL-native |
| Visual QA | Geometry checks, footer 0.13, journal table controls | No new actual screenshot; old DEV12 screenshot not new evidence |
| Scope retained | 38 relational projections, 14 report definitions, KYC, admin, financial engine | No new SQL migration, no full parity or formal UAT |

Remaining: 114 partial, 23 alternative controls, 33 policy-blocked, 18 available SIM. All D-01–D-20 open. No production use. No paid service, Figma or Work calls. No claim all functional gaps closed.
