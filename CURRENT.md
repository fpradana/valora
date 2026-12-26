# VALORA active context
Branch: work/cp95-cp99

## CP96B import/export security & integrity — candidate ready for [batch-gate] CI

Base commit: `2a1db6a56d41f4295b090415c60f4dcae8b0e173` (CI baseline `51943432819` PASS, PostgreSQL `51943432791` PASS).
Audited CSV/XLSX import reader, normalizer, ZIP security guard, `read-excel-file` v9.3.25 API, server validation, preview/commit/retry/isolation/RBAC, and exported CSV/XLSX contents.

Changes:
- `src/import-read995.mjs`: added `MAX_CSV_BYTES` (1 MB) and non-empty check before and after `arrayBuffer()` in `readImportRows` so direct callers cannot exhaust memory/CPU on oversized CSVs. Preserves existing mock-file tests without `.size`.
- `tests/cp96b-import-security.test.mjs`: added 7 tests covering CSV BOM/CRLF/LF/CR/quoted delimiters/Unicode/empty rows/malformed quotes/headers/extra cols/unsafe ints/bad cell types, oversized/empty CSV rejection, template XLSX `validateXlsx95` + `readSheet`, zip bomb/path traversal/duplicate/encrypted ZIP rejection, `guardImportRows95`, financial integrity (draft-only, unchanged cash/stock/invoice counter/ledger), duplicate external codes across previewed batches, retry, stale version, cross-teller isolation, and RBAC.

Browser QA (Playwright Chromium, synthetic sandbox, 3 editions + `390x844` mobile):
- Classic, Purity, Aura: template CSV (BOM + exact headers), empty validation, corrupt XLSX rejection, CSV mixed preview/commit/PARTIAL, per-group retry (`Ulangi grup ini`), real XLSX upload via `read-excel-file/browser` v9.3.25, duplicate detection, and `0` doc overflow (desktop `1366/1366`, mobile `390/390`).
- All 6 imported transactions confirmed `workflow: DRAFT`, `scenario: REVIEW`, no `invoice_no`.
- Exported Manager `SUMMARY` CSV (`csvHasBom: true`, 2 rows, 10 cols) and XLSX (`Internal`, 2 rows, 10 cols) match identically when parsed back.
- Note: Classic (`app/classic/operations.jsx`) remains frozen; active app mounts shared `app/components/operations.jsx` across all 3 editions.

Local checks: targeted import/export tests 21/21 PASS (`cp96b-import-security`, `cp96-csv-safety`, `cp96-xlsx-literal`, `import-read995`), `qa:syntax` 850/850 PASS, `tsc --noEmit` PASS. Local PostgreSQL credentials not configured; disposable PG gate runs in CI `[batch-gate]`.
CP92 remains policy-blocked. Production/Commercial HOLD; no main merge.
Evidence: `C:\Users\fprad\.gemini\antigravity\brain\5eb61c4b-7e38-44fb-9d42-9555cd18e9a2\scratch\cp96b-evidence\`.
Next: verify `[batch-gate]` CI runs on `work/cp95-cp99`, then proceed to CP97.
