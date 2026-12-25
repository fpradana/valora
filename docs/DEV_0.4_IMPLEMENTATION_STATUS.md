# DEV 0.4 — Stabilization + KYC, Compliance & Approval

Baseline: verified local `VALORA_DEV_0.3_Transaction_Financial_Engine.zip` / source folder; exact Windows RUN_QA ZIP inspected; Work screenshot summary available, raw Work report ZIP not available. No calls to Figma/Codex. Preserve origin patch, versioned transactions, 17 finance projections, synthetic-only policy. No production sign-off.

| Scope | Implementation | Verification / remaining |
|---|---|---|
| V03-001 | Strict calendar date validation on list/archive/export, includes leap year | Node domain + direct HTTP handler test PASS; browser QA scripted, not run |
| QA-002 | Temporary sibling, same volume, physical dependency copy; no cross-drive junction; default bundler | Original Windows log indicates resolve path bug; proposed fix not verified on Windows |
| QA-003 | Incremental stdout/stderr with exit/signal, environment.log, health gate | Missing dependencies status tested; actual Next output still needs local run |
| QA-004 | Playwright 8 users + KYC/screening UI + invalid dates + previous financial flows, Edge fallback | Not run; browser dependency unavailable here |
| QA-001 | Preserve active-step save and 3-piece draft persistence | Backend tests PASS; browser pending |
| SINTA manual pp18–30; technical spec KYC validation | Five types, type/archived filter, versioned KYC request and review, synthetic identity ref, masked profile, basic representative/BO, metadata documents | Tests PASS; no real vault, external identity/eligibility verification, document scan, full BO relationships, address registry/import, complete filter parity |
| SINTA manual merge pp23–24 | Maker-checker target/source archive; source refs and target history retained | Tests PASS; no field-by-field merge, multi-step chains, automatic movement of documents |
| SINTA watchlist pp62–65; technical rule engine | Synthetic watchlist, manual screening with PEP/risk/CDD/EDD, distinct potential/confirmed, independent reviewer | Tests PASS; no official list, automated fuzzy matching, lifecycle maintenance, match clearance or legal risk policy |
| D-01 OPEN; technical rule engine | Separate manual THRESHOLD/TKT/TKM/EDD cases with mandatory indicators; no regulatory numerical threshold | Tests PASS; no auto determination, no regulator export, no transaction state coupling |
| Approval | Preserve existing transaction gate; KYC profile/document/merge independent checker; second Compliance actor for screening/cases | Tests PASS; not universal maker-checker, no rules-based assignment/escalation SLA |
| Data | 7 new state collections persist via JSON/Drizzle JSONB codec; 17 existing typed finance projection tables unchanged | JSON & codec tests PASS; no new canonical relational KYC tables; actual PG tests SKIP |
| UI | React KycProfile, KycReview, ComplianceWorkspace, role nav, V1.6 palette and spacing | Syntax transpile only; no screenshot or pixel parity claim |

Security/scope: synthetic only; do not use real PII. Role-specific access via domain service, tenant and branch scope, maker-checker, optimistic version, restricted AML workspace, no raw identity ref in KYC read endpoints. Current sandbox storage and authorization model not production audited. Default demo account credentials are unsuitable for deployment.

New APIs: GET customers/:id/kyc, kyc/workspace, kyc/requests, kyc/merges, compliance/workspace. POST customers/:id/kyc, customers/:id/documents, kyc-requests/:id/review, kyc-documents/:id/review, kyc/merges, kyc-merges/:id/review, compliance/watchlist, compliance/screenings, screenings/:id/review, compliance/cases, compliance-cases/:id/review. Existing idempotency, origin and session checks inherited. Not full 159-contract implementation.

Actual local result: 65/65 tests pass, 2 PG tests skipped, fresh seed 18 transactions and ledger debit=credit 18,044,500. Full Windows QA, Next build/typecheck, Playwright and PG integration pending. D-01–D-20 remain open; no official threshold/AML policy, real approval or HPP posting.
