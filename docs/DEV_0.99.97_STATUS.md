# VALORA DEV 0.99.97 — Beta operational invoice numbering

Stable runtime baseline: DEV 0.99.94, 1,130/1,130. Cumulative source baseline 0.99.96. This iteration addresses invoice numbering only; do not claim all transaction or SINTA gaps closed.

## Implementation
- Optional series (0–12 uppercase ASCII letters/digits) on immutable versioned invoice templates, fixed DEMO marker, shared per-tenant BNS/BNB monotonic sequence. Existing templates without series retain original format. Omitted series preserves current series; explicit empty clears it. Preview and submit use same candidate logic. Existing issued invoices remain unchanged.
- Admin-only `POST admin/invoice-counter-advance` with `synthetic:true`, numeric `expected_counter`, string `next_sequence`, reason, idempotency key. May advance at most 1,000,000 unused sequence positions; cannot reset/decrease or perform a no-op. Collision checks for both BNS/BNB at new candidate; stale counter rejects. Audit `INVOICE_COUNTER_ADVANCED` and existing admin configuration event. Submit checks exact tenant invoice collision before stock reservation or counter mutation. No changes to rates, calculations, settlement or approval rules.
- UI: optional series editor, history series column, preview, last counter, explicit advance dialog, client validation and persisted reload. Server authoritative; preview non-reserving.
- Migration `0018_invoice_series.sql` adds optional checked series column on `valora_finance.invoice_templates`. Projection and administrative shadow compare include series; NULL legacy row maps to missing series. Existing records remain immutable. No dependencies added. PostgreSQL migration not executed locally.

## Limits and remaining work
- Manual 07-050 describes daily/monthly/yearly reset, 07-051 describes tokenized pattern including KUPVA code, transaction type and date, template name and sequence. Neither is fully closed. Current simulation design intentionally prevents reset; period-based namespace and flexible tokens need further safe design. No official numbering certification or submission. No release or public access policy change.
- Original manual PDF not reopened, evidence based on retained step extract and source. No formal UAT promotion. No claim that all SINTA features are included.
- Monthly LKU editor and per-currency detail, regulatory restricted exports, remaining operational acceptance, feedback/onboarding/hosting pending. Prioritize reporting gap closure next and schedule checkpoint runtime QA for accumulated features before beta.

## Verification
- Local tests: 838 distinct named passes, all 833 prior names retained plus 5 new. First full-run interrupted by execution time limit after 620 passing results; remaining 218 executed separately. No failures observed; not a single completed full run. Evidence JSON and both logs included. Targeted prior+new numbering 15/15. Final gate+shadow+numbering 13/13 after adding browser case. JS syntax and JSX parsing passed, not full build/typecheck.
- One new Playwright scenario, not run, mandatory by exact name in gate. Standard target 838+245+7+42=1,132; dedicated security 16; total 1,148. Formal UAT 0/218. Actual browser, PostgreSQL migration/typed projection, production build and dedicated security regression not run on this version. Use fresh synthetic DB for runtime retest.
