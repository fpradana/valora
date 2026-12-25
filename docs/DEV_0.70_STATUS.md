# DEV 0.70 — Targeted cumulative checkpoint (not full roadmap completion)

Baseline: DEV 0.50 verified Windows 375/375, DEV 0.55 local 220/220. This release is a cumulative implementation of selected DEV56–70 workstreams, not 15 independently completed releases. Source begins from actual DEV55 ZIP; all DEV51–55 features retained.

## Implemented after DEV55
- CIF: scoped approved-profile region/birth-date filters, document record status NO_RECORD/REVIEW_PENDING/VERIFIED_ONLY/HAS_REJECTION, export parity, scoped PostgreSQL metadata read. No official document completeness, identity or eligibility determination. Pending requests are not approved profile data.
- Reporting: denomination group live drilldown, unique transactions, matching subtotal/volume/quantity separate from whole-transaction totals and payments. Existing aggregate drilldowns retained. Preview hash is aggregate-content check, not historical transaction membership proof. PDF/HTML report filter context. All 14 internal reports snapshot/role/export regression over rich dataset. Official formats remain blocked.
- Worklist: validated direction, date and payment filters and optional paged API. SQL pagination for non-text queries; scoped JS fallback for exact text semantics. UI still filters already scoped unpaged queue locally; no claim of UI SQL pagination. Added date/status filter controls.
- Security: strict UTF-8 JSON, rejection of nested prototype-sensitive keys and nesting beyond 32; no claim of independent security audit. No changes to financial write policy.
- Visual: baseline 156 screenshot contact-sheet triage; expanded filter grid, larger label and targets; full-header sorting and existing modal locking retained. No new rendered browser evidence.
- QA: extend standard CIF browser and rich denomination browser checks; extend PG existing integration cases for approved metadata/document and review pagination; no weakening old assertions. QA version/prefix follows VERSION. Fresh disposable DBs.

## Executed locally
231/231 backend/unit/HTTP tests PASS. 8/8 JSX parse checks (TypeScript parser, not full typecheck); mjs syntax checks. Isolated rich seed and validation PASS: 102 transactions, 44 shifts, 97 ledger entries, balanced IDR 462798500 debit/credit. See logs. No new migration or dependency. PostgreSQL real integration, browser, production build, full typecheck and scale benchmark NOT_RUN. Expected 146 browser + 22 PG + 231 local = 399 automated tests (counts subject to runner actual).

## Remaining decisions and gaps
- Entire 188-step manual field-by-field audit, formal 114 partial rows and 23 alternative-control rows remain open. 8 register rows have specific new deltas; all formal parity statuses retained. 33 policy-blocked rows remain blocked. See updated acceptance and UAT matrix, not sign-off.
- KYC representation/merge policy, official screening/risk/EDD, official bank/permitting fields, regulator schemas and actual submission, real PII, MFA/account recovery, reversal/adjustment and accounting policy require separate approval. No production gate changed.
- Canonical writes remain JSONB transition architecture with 38 typed projections. SQL review API improved, other reports/monitoring retain adapter. Full relational rewrite and actual HTTP load/large concurrent financial workload not completed.
- Full-resolution visual audit and mobile/keyboard verification not completed; only baseline contact-sheet triage. QA on current release still needed.
- Backup/restore, concurrency and scale actual Windows regression to run in new disposable DBs. Do not claim 399 pass until received.
