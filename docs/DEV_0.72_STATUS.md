# DEV 0.72 — Partial backlog recovery (invoice, cash history, reports, backup)
Actual source DEV 0.71 is the base; last verified Windows release remains DEV 0.50. This is an internal checkpoint; do not request user QA yet. No migration, dependency, financial policy or financial-write logic changes. Simulation only.

## Implemented and locally verified
- Invoice: one shared read-only projection includes business date, branch/location, representation mode, source/purpose, currency totals, payment legs and total allocation/realization/remainder. Does not include raw payment evidence or representative identity. HTML batch, individual PDF and screen show corresponding fields. PDF includes grade, volume, all lines, totals, and simulation disclaimer. Existing invoice template preserved. Two actual synthetic PDFs rendered and inspected. Real browser print remains unverified. Invoice counters/patterns, official legal format, representative registration master and approved identity data policy remain open.
- BNS/BNB: regression confirms changing representative mode resets document gate, split payment retained in draft, submit blocked until checklist complete, independent review still required. This is additional evidence of existing control, not new representative registration/lookup.
- Cash/shift: GET cash/movements and shifts support dates (WIB; shift uses opened_at), branch, location, status and optional page/limit, preserving legacy unpaged response. UI filters already-authorized data locally for movements, shifts and reconciliations; adds read-only detail modal. Reconciliation API existing server filter preserved. No auto adjustments, actor attribution not invented. Server-paged UI and cash variance maker-checker not added.
- Reports: optional analytic currency filter for ALL, CONSOLIDATED and SUMMARY. Selects entire matching transaction, including other currencies; explicitly labeled. Same snapshot hash and group drilldown; filter included in HTML/PDF. SQL read adapter reuses domain rules; existing PG equivalence test expanded (NOT_RUN). No official regulator definition change.
- CSV: shared escape for formula markers preceded by whitespace/control, in journal/CIF and reports. XLSX unchanged, explicit strings. Backup: reject noncanonical unsigned cash/stock/ledger amounts, missing tenants, duplicate canonical keys and unsafe map keys, even when checksum matches. Restores still refuse overwrite. Security hardening not independent audit.
- Acceptance evidence updated on 9 SINTA register pages; no formal status promotion. 188 steps retained, 181 UAT scenarios, all UAT NOT_RUN.

## Actual verification
244/244 Node tests (238 inherited + 6 new) PASS; 8 JSX parsed and all MJS syntax PASS. Rich seed: 102 transactions, 44 shifts, 97 ledger entries, Rp462798500 debit and credit, invariants PASS. Two existing browser scenarios and existing PG report test expanded; not executed here. Build, full typecheck, actual PG, browser, HTTP PG scale NOT_RUN. Previous environment dependency blocker not independently resolved in this checkpoint. 148 planned browser tests and 23 PG integration tests unchanged in count.

## Remaining gates (not complete)
- Full BNS/BNB workflow and representative registration/lookup, official invoice numbering and full print/responsive verification; independent UAT.
- CIF lifecycle, approved merge semantics, KYC lifecycle and administration/profile validation; user management UI.
- Cash variance review policies and detailed server-side cash history, low stock and rate detail, operational UAT.
- Report-by-report field mapping, complete filter matrix, print/export browser evidence, historical monitoring enhancements. Existing PDF Latin limitation persists.
- Relational canonical-write migration and native aggregation, actual HTTP PG load, concurrent financial workloads at scale, backup/restore actual PG verification.
- Session/CSRF/import/export/backup threat review, independent security audit; visual finalization, accessibility and responsive actual-browser tests; full manual field-by-field audit. Policy gates remain closed.
- Formal UAT requires user/authorized reviewers. No promotion of 114 PARTIAL or 33 POLICY_BLOCKED entries without sufficient evidence. No claim of release readiness.
