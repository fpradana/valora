# DEV 0.14 — PostgreSQL Stabilization & Data Integrity

Source: exact DEV 0.13 ZIP; QA Windows 2026-12-05T08-59-45-982Z (PG 119/125 browser, 144/144 backend, build/types PASS); PG integration 8/8, logical backup/restore and lifecycle 8/8 PASS. Full-stack runner FAIL, cleanup PASS. Synthetic only.

| Scope | Implementation | Evidence/limits |
|---|---|---|
| P0 shared snapshot | clone payloads and metadata counter during decode; JSON-semantic diff | direct regression and serialized multi-commit PASS |
| P0 lost write | canonical readback before projection sync and commit; transaction rollback on mismatch | local lost/extra/changed row + metadata regression PASS; actual PG pending |
| Six browser fails | same 125 checks retained; persistence scenario covers BNB draft, review metadata, screening, rename, document catalogue create/update, opening stock | harness PASS; UI not rerun; disabled Save may be unrelated |
| Financial | both FX directions, separate commits, approval, exact cash/stock deltas, handover, duplicate settlement replay, cross tenant denial | harness PASS; actual PG pending |
| Real PG QA | 10 tests prepared; restart isolated HTTP demo server and assert session/draft survives; reopened pool integrity | NOT_RUN, no PG server/dependencies in builder |
| Integrity | read-only canonical invariants and SQL EXCEPT ALL on all 38 projections; counts only; PG browser and restore runners check | actual SQL NOT_RUN; no auto-repair; cannot prove historical correctness of DEV13 |
| Isolation | fresh valora_dev14 / valora_app14 / valora_qa14 prefixes; reject known DEV13 DB names in store and migrate | use fresh database and seed, preserve old DB |
| Baseline | 148/148 local backend; no dependency/schema changes; unchanged domain financial rules, 14 reports, 188 parity register | browser/build/TypeScript/PG pending; no production certification |

No expansion of feature parity or redesign. Native backup/restore, full canonical relational migration and D-01–20 still open. No paid services.
