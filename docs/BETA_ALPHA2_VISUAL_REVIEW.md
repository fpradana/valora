# Beta Alpha 2 — Visual baseline review
Source: supplied Windows QA archive `valora-dev-0.99.99.zip`; 212 PNGs including repeated role/viewport states, not 212 distinct screens. All viewed in 8 overview contact sheets; detail 121 and 94 inspected at readable scale (top portion). No claim of full-resolution acceptance or inspection of every interactive state.

| Evidence IDs (inventory.csv) | Observation | Action / priority |
|---|---|---|
| 004–024, 146, 155, 164, 178, 191, 202, 212 | Cohesive dark sidebar and light content, role-specific dashboard hierarchy. | Preserve design system; verify live role shortcuts and accessibility. |
| 001–003, 031, 039, 051, 080–082, 115, 121–123, 130, 142, 151, 160, 173, 185, 190, 199, 209 | Report pages long; large catalog plus filters, preview, snapshots and detail increase vertical scroll. | P1: compact annual LKU editor + direct month actions implemented; consider collapse sections with clear current context. |
| 121 (readable crop, original 1366×2383) | 8-column LKU table creates narrow input fields and hides rightmost closing values; header/scroll hint present. | P0: combine generated values and editable input in 3 adjacent cells, five columns total; recheck width at 1366/375 and large nominal input. |
| 093–100 (94 readable crop 375×1877; 100 original 375×2540) | Mobile stepper/inline errors visible, but long vertical forms and stacked navigation actions. | P1: verify focus/scroll and primary action visibility; no speculative changes to wizard this build. |
| 026–027, 044, 085–086, 104, 124 | Transaction detail, review and underlying have long stacked content. | P1: prioritize summary and clear progressive disclosure in next acceptance round. |
| 058, 060, 066, 088–089, 099, 106–109, 111, 116, 119–120, 129, 165 | Dialog overlays and form errors present at overview. | Verify keyboard focus return, errors and 200% zoom in runtime; no blanket pass from screenshots. |
| 036–037, 048–049, 098, 105, 125–127, 180, 194, 204 | Import preview/result hierarchy consistent; red negative states and long error listings. | Verify negative cases and error navigation with tester. |
| 030, 062, 077, 134, 138–139, 148–149, 154, 157–158, 163, 169–170, 177, 182, 196, 206 | Lists and filters consistent across roles, many dense table states. | Verify applied filters, empty state, keyboard sorting and responsive scroll. |

Alpha 2 UI source changed only LKU and release label; no actual Alpha 2 screenshots or production build generated. Contact sheets are overview evidence only. The original screenshots can be recovered by exact archive paths in inventory. Details/crops 122 and 100 are supplied as additional review assets, not claimed full-resolution inspections.
