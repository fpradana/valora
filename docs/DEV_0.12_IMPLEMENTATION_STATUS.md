# DEV 0.12 — Enterprise UX & Functional Deepening

Baseline: exact user DEV 0.11 ZIP and Windows QA ZIP 2026-12-05T08-16-30-137Z (131 backend PASS, 121/123 browser, build/typecheck PASS). DEV12 136/136 backend PASS; five new tests; JSX syntax 7/7; sample PDF rendered and text extracted. Browser 124 scenarios prepared (117 standard + 7 rich) NOT_RUN. Build/typecheck NOT_RUN. PostgreSQL 8 SKIP. No dependency/schema change.

- Regression fixes: scoped combobox selector and geometry check with useful failure detail; CSS full-width explicit, right alignment and responsive controls.
- Common UI polish: toolbar, field, table numeric alignment, pagination, panel headings, focus and report cards. No new actual screenshot claim.
- Journal: review/physical filters, backend validation, applied filter for CSV/XLSX/ZIP, archive state after load. Preserve scope and financial workflow.
- ZIP PDF: internal only, scoped Manager/Admin, max 50 eligible transactions; HTML compatibility; single internal download; Latin/WinAnsi; unsupported text explicit failure. No counter or financial change. PDF sample verified by Poppler. No official format or timestamp-range filter.
- Remaining: actual Windows QA, 114 partial SINTA steps, UAT, KYC/admin/report definitions, relational canonical DB, PG, independent security and D-01–D-20. This is an incremental version, not full closure or production-ready.
