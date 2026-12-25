# DEV 0.19 — Operational Integration & Scale QA
Source: exact DEV18 checkpoint, derived from DEV17 ZIP. No Windows results for DEV17/18; last verified DEV16 (160 backend + 128 browser PG + 11 PG). No production sign-off.
| Area | Actual delta | Evidence / limit |
|---|---|---|
| Physical count history | Scoped date/status/location filtering, paged summary, detail by event id, legacy list preserved | 2 new backend tests PASS; no approval or automatic financial adjustment |
| UI | Filter and detail dialog, WIB date, exact piece counts, full header sorting retained | 8 JSX syntax PASS; 1 new browser check prepared |
| Scale | 5000 actual domain-created empty synthetic drafts across two tenants, no settlement or handover | 1 local test PASS; separate disposable PG database benchmark prepared, NOT_RUN |
| SQL | Migration 0010 index; parameterized direct projection count compared with scoped adapter total on scale fixture | actual PG migration/benchmark NOT_RUN; no SQL replacement for application reads |
| QA | 169/169 backend local PASS; 133 browser checks prepared incl 7 rich; 12 PG integration prepared incl count roundtrip | actual browser, PG, build, tsc NOT_RUN; no new dependency |
| Parity | 188 existing rows preserved; affected stock/monitoring notes updated | no status promotion, no formal 188-step manual execution |
| Remaining | master lifecycle, review policy, complete reporting/regulatory schemas, canonical relational DB, concurrent load/security and UAT | open; synthetic only |
