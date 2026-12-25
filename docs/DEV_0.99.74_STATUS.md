# DEV 0.99.74 — Shared UI/UX polish and accessibility

Baseline: DEV 0.99.73, Windows full-stack automated evidence 999/999 PASS (run 6ef04bb1a28745e7ae8433a6911bf9cf). This historical evidence is not approval of DEV 0.99.74 or production release.

## Visual review scope
All 207 baseline PNGs in 2026-12-07T08-59-37-154Z.zip were viewed as seven contact sheets; selected screenshots were inspected at larger size. This is a broad visual review, not a pixel-by-pixel or complete interaction audit. Findings below are design judgments, not proof of functional failure.

| Evidence (baseline filename) | Finding | DEV 0.99.74 response / remaining work |
|---|---|---|
| DEV12_Filter_1366.png, DEV12_Filter_1680.png, DEV71_Worklist_Server_Filter.png | Dense filter columns reduce reading space; dates can be separated across rows. | Journal/review minimum column width increased; journal three-column layout at 1100–1490px; action placement preserved. |
| DEV17_full_header_sort.png, DEV12_Filter_1366.png | Sort indicators compete with column text; numeric values need stable digit widths. | Smaller neutral sort indicators; tabular numerals and consistent line-height; sorted semantics preserved. |
| DEV50_CIF_Profile_Filter.png, other-01_Penukaran_valas.png | Centered empty-state graphics and large vertical whitespace occupy workspace. | Shared compact left-aligned empty state; same messages and icons; no business state change. |
| DEV9938_compact_upload_mobile.png, DEV13_Import_1366.png | Upload already uses horizontal composition; focus must be clear without increasing decorative content. | Explicit focus-within outline, existing full-width upload and right-aligned actions retained. |
| DEV9913_Admin_Invalid.png, DEV993_modal_error.png, DEV996_backend_field_error.png | Inline feedback exists; inspect whether shared composition preserves all accessibility references. | Merge external and generated IDREFs, preserve error state and field identity; wrap long error text, make summary links readable. |
| DEV9961_rate_bulk_editor.png, DEV9963_stock_bulk_editor.png | Wide editors require keyboard-accessible horizontal scrolling. | Visible outline on scroll region; existing sort, paging, horizontal scroll preserved; ResizeObserver fallback. |
| admin-01_1366.png, manager-01_1366.png, owner-01_1366.png, teller-01_1366.png | Role dashboards are functional but many similar KPI cards; opportunity to improve prioritization. | Pending dedicated dashboard polish, not changed in this release. |
| DEV9915_wizard_refresh.png, DEV9956_wizard_registration_selected.png, DEV9940_wizard_mobile_selection.png | Wizard long-form density and mobile workflows need separate interaction audit. | Pending dedicated wizard pass; no routing or business logic changes. |
| DEV81_wide_report.png, DEV78_Monthly_Recap.png, DEV999_underlying_checklist.png | Complex tables and extended forms warrant page-specific hierarchy review. | Pending reporting and underlying workspace pass. |

## Implementation
- Shared Field and CheckField preserve caller/child descriptions, invalid state and field key; generated error/helper references de-duplicated. Four new unit cases cover composed labels, error metadata, required flag and cleared feedback. Close button explicitly non-submit.
- Screen-only stylesheet changes for journal/review, shared empty state, focus, line heights and table readability. No print/invoice CSS modifications. Existing layout, color identity and DOM selectors maintained.
- No change to data, business logic, API, financial engine, permissions, schema, dependencies or routing. Existing formal UAT status retained.

## Evidence
- Local Node unit/HTTP: 715/715 PASS (4 new), 0 failed/skipped/cancelled/todo. Release gate exact target synchronized to 715 + 239 + 7 + 42 = 1003.
- Chromium static fixture with real stylesheet: shared upload/table 6 viewport runs PASS; journal/archive/review/detail 24 combinations PASS; new empty-state + keyboard focus 6 viewport runs PASS. Widths 375, 600, 768, 900, 1366, 1680. First new fixture run caught inherited center alignment; added justify-items:start and reran PASS. Static markup is representative, not React/Next full-stack or WCAG certification.
- Production build, TypeScript, actual Next browser, PostgreSQL retest and formal UAT for 0.99.74 NOT RUN. Project dependencies not installed here. No UAT promotion. No need to rerun Windows for this intermediate polish checkpoint; cumulative Windows QA required before release.

## Next
DEV 0.99.75: dashboard/action hierarchy, transaction wizard and complex workspace visual polish; maintain strict 1003-test baseline and all remaining acceptance gates.
