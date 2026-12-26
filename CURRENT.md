# VALORA active context
Branch: work/cp95-cp99

## CP95B report visual QA & remediation — candidate ready for [batch-gate] CI

Base commit: `264242febc9f1e2530ab29c5989959ce68c619fe` (baseline CI `51937200019` PASS, PostgreSQL batch gate `51937200038` PASS).
Audited all 14 analytical reports across Classic, Purity, and Aura (42 desktop combinations + mobile `390x844` + 48 exports) on a disposable rich synthetic sandbox (`102` transactions). Rendered actual PDF pages via Chromium `--headless=new` and inspected screenshots, printable HTML, CP95A `usd_equivalent=RECORDED`, long 80-char receipt/search filters, empty reports, wide 18/19-column tables, and pagination.

Defects found and fixed:
- Purity report catalog cards clipped/overflowed `.v20-report-category` (`Detail`, `Agregat`, `Inventaris`, `Review terbatas`) on desktop and mobile because `.pu-report-card19` reserved a fixed `16px` 3rd grid column. Updated `public/valora-edition-purity.css` and `public/valora-bundle-purity.css` to `auto` with right-aligned wrapped category label (`max-width:74px`).
- Aura report catalog cards crowded/overflowed `.v20-report-category` on mobile (`390px`) because `.au-report-card19` reserved fixed `36px`/`34px` 3rd grid columns. Updated `public/valora-edition-aura.css` and `public/valora-bundle-aura.css` to `auto` with right-aligned wrapped category label (`max-width:80px`).
- Re-verified live in Chromium: 0 overflows on Purity desktop (Manager 7 cards, Compliance 12 cards), Purity mobile (7 cards, `390/390`), and Aura mobile (7 cards, `390/390`). Added `tests/cp95b-report-card-layout.test.mjs`.

Frozen limitations (unchanged): Classic printable HTML (`app/classic/operations.jsx`) remains hash-frozen and omits `Tampilan`, `Rincian konsolidasi`, and `Ekuivalen USD internal` (Classic on-screen panel and PDF include them). Classic snapshot save lacks `reportSaveReceipt`. CP92 remains policy-blocked. Production HOLD; no main merge.

Local checks: targeted tests 48/49 PASS (only failure: known Windows CRLF hash mismatch on untouched `app/classic/beta-feedback.jsx`; LF verified on Linux CI), `qa:syntax` 847/847 PASS, `tsc --noEmit` PASS.
Evidence: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp95b-evidence\`.
Next: verify pushed `[batch-gate]` CI runs on `work/cp95-cp99`, then continue CP96–99 scope.
