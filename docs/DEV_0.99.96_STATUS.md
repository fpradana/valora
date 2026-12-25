# VALORA DEV 0.99.96 — Beta account contact & underlying export completion

Baseline: 0.99.95; stable full-stack 0.99.94 (1,130/1,130). Closed beta uses synthetic data only. No public access enabled.

## Changes
- FR-02 / SINTA 02-007, 02-009, 02-010: account creation and versioned profile editor now support optional email (example.invalid only) and synthetic phone reference (DEMO-...). Account listing displays and searches contact metadata; Admin-only and tenant-scoped. Legacy accounts without these fields remain valid. Explicit empty string clears contact; omitted fields preserve it. Profile-only change does not alter password, role, assignment or session. Profile audit records which contact field changed, not the value. Contact values are not added to login identity or password recovery. No email/SMS service. No changes to protected Admin policy.
- FR-25 / SINTA 25-172, 25-173: added POST underlying/documents/export, Compliance only, synthetic=true, exact same scoped filtering as directory without pagination. Excludes draft, archived, mismatched customer, and other tenant records; validates integrity before export. Export body does not include document contents, hashes or customer identifiers beyond directory display label; explicit internal synthetic marker in XLSX and PDF. Audit logs export format, dates, count and search-applied flag, not search text or document content. Existing idempotency protection retained. XLSX 5,000 rows and PDF 500 rows maximum; over-limit rejects rather than truncates. Empty results can export a header-only file. PDF uses existing Latin/WinAnsi renderer; unsupported characters require XLSX. UI buttons disabled for unapplied filters, loading/read error and limits.
- Two Playwright acceptance scenarios added: actual account profile edit with client invalid contact rejection and reload; filtered metadata download of XLSX/PDF with unapplied-filter guard. These are authored, not executed. Gate now requires both by exact name. Existing 242 cases retained, 244 total.

## Deliberate decisions / remaining gaps
- No destructive invoice counter reset. Existing shared tenant counter protects historic numbering; a safe versioned numbering policy (including sequence namespace and uniqueness) is still pending. This iteration does not claim invoice setting parity or all master/admin complete.
- Phone reference is a synthetic field, not actual phone number validation/delivery. Real identity/contact handling is outside beta. Role mapping and official account recovery still require operational acceptance.
- Monthly LKU editor/per-currency details and four AML/export categories remain pending. Historical register requires detailed manual acceptance; no feature completeness percentage or UAT promotion. Original manual PDF not re-opened this iteration.
- No dependency, financial engine, SQL schema, authentication or deployment-policy changes. Beta remains local synthetic. No production build, full typecheck, real Next browser or PostgreSQL run here. No fresh full preflight; separate local unit/HTTP regression and gate regression.

## Evidence
- Six new tests: contact creation/codec, profile edit/replay/clear, invalid scope/no mutation; export metadata/serializers, denial/filter, cap/corruption. Total unit/HTTP target 833. Standard QA target 1,126 = 833 + 244 main browser + 7 rich + 42 PG. Dedicated security 16 retained; cumulative target 1,142. New browser scenarios mandatory by name. All 218 formal UAT remain NOT_RUN.
- Next: operational transaction gap closure and safe numbering policy, then report/compliance (LKU editor and synthetic exports), feedback/onboarding and safe closed beta hosting.

Final regression: 833/833 PASS, 0 failed/skipped/cancelled/todo (full rerun after gate update). Targeted 6/6; gate 6/6; syntax 11/11.
