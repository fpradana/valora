# VALORA DEV 0.10 — implementation evidence

Simulation only. Source DEV 0.9; user Windows QA ZIP 2026-12-05T06-50-37-557Z: 115/115 backend, 112/112 browser, build and typecheck PASS. 116 screenshots reviewed via three contact sheets and rich dashboard detail. DEV10 does not inherit a browser/build pass automatically.

| Area | Delta | Evidence / limitations |
|---|---|---|
| CIF | CSV/XLSX four-column preview, atomic serialized confirmation, blocked row handling, scope, tenant deduplication, archived CIF checks | 4 domain tests; browser pending. Not full profile import, no real identity |
| Documents | Inert synthetic TXT 8 KiB, hash, scoped download, audit, metadata review, backup checksum | 3 tests; no production file vault, encryption, malware scanning or real IDs |
| Administration | Versioned dummy legal profile and bank references with date and enum validation | 1 domain test; no legal/bank verification or payment integration |
| XLSX | Internal exports use existing audited endpoints, inline string cells; no formula execution and exact integer text | 1 test; generated example CRC/XML checks passed; actual Excel and browser parser pending |
| Reports | Existing 14 v2/v3 definitions retained; eligible internal snapshot XLSX, improved preview styling | Existing all-report and snapshot regression PASS; no new official calculation/format |
| Transactions | Existing financial engine unchanged; XLSX journal with existing permission, improved presentation | 115 previous tests retained; review edit, invoice ZIP, reset/import stock still gaps |
| Visual | Stacked daily time-series (previous four visible rows caused by max-height + scroll), focus/legend toggle, selected period total, Manager actions, less duplicate Admin/Compliance metrics, global refinements | Source syntax PASS; Windows visual verification pending |
| DB | 4 new typed projection tables, external_ref uniqueness, migration 0008, prior allowlist extension | Codec and projection objects PASS; 7 integration tests SKIP; JSONB canonical, no RLS or 98-entity completion |
| QA | 124 backend tests PASS, 117 browser checks prepared (110 baseline + 7 rich), rich invariants PASS | Build/typecheck/Playwright NOT_RUN; no Next.js installed in builder |
| Parity/UAT | 188 normalized manual headings checked against pages, changed sections pp14–16, 18–30, export chapters/source reviewed; 129 scenarios with 31 supporting evidence links | Formal all NOT_RUN; delta audit not complete field-by-field |

Known release blockers: 5 formerly unimplemented steps remain, 111 partial steps, 33 policy-blocked, 21 different controls; PG actual, full formal parity, independent security, final HPP, accounting, regulator formats, D-01–20 all open. No production use. No Figma/Codex/Work calls or paid services.
