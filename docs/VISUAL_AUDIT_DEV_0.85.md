# DEV 0.85 visual audit / first refinement pass
Source: 2026-12-05T17-15-52-818Z.zip, DEV 0.84 HF1 successful Windows QA. 168 PNG files reviewed via six contact sheets, selected original-size examples inspected. Contact sheets allow triage only; not full pixel-level audit.

| Evidence | Finding | Change | Verification |
|---|---|---|---|
| DEV70_CIF_Document_Filter.png | Up to eight narrow controls on row; generic toolbar overrides grid | Explicit scoped grid, responsive field widths and 44px control heights | Chromium fixture 375/768/900/1366/1680px; app QA pending |
| DEV84_Stock_Report_Filter.png | Dense controls, centered icons, catalog search competing for width | Grid, top-aligned icons and constrained search | Same fixture; app QA pending |
| DEV71_Worklist_Server_Filter.png | Dense filters and competing actions | Same grid; wrap existing buttons in dedicated action row | Fixture plus JSX syntax; app QA pending |
| DEV13_Import_1366.png | Existing right-aligned import actions and full drop area | Preserve existing upload behavior; no import redesign in this pass | Existing baseline QA only |
| Other 164 images | Triage: dashboards, journals, modal, tables, reports and workflows; no individual closure asserted | Global panel header and row button styles; detailed per-screen pass open | New full app QA pending |

Note: Full-page captures can place sticky elements in the middle of stitched screenshots. Do not infer a live layout defect solely from that capture artifact. Next visual pass: inspect individual dashboard, wizard, modal, import and journal states, including keyboard and overflow. Keep contrast, scroll, full-header sorting and finance workflows under regression. No regulatory claims.
