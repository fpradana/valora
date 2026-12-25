# DEV 0.99.53 — KYC Document Binding & Scope Isolation

Baseline DEV 0.99.52. DG-15 / UAT-A19 targeted, not formally accepted. PRD v0.2 calls for two branches, a tenant without branches, five roles, direct access denial, and separate empty/error/forbidden profile feedback.

## Implementation
- KYC audited download now requires unique metadata and payload, matching tenant/branch/customer/document, and a uniquely matched customer. Validates inert synthetic content, UTF-8 byte length and SHA-256 before emitting access event and returning content. Missing payload retains NOT_FOUND; invalid binding/content returns DOCUMENT_INTEGRITY. Scope and role authorization remain before payload access. No content in command cache.
- KYC metadata attachment flag requires matching binding and customer; it does not certify checksum until download. Backup validation applies same binding and content checks. Existing inconsistent backup data can be rejected and requires investigation, not automatic repair. Historical archived customer records remain eligible under existing policy.
- No expansion or reduction of policy: same branch teller at a different counter can access authorized KYC (branch-scoped), while draft transaction access remains counter/creator scoped. No real identity file support.

## Evidence
- 575/575 local tests, six new; full regression no failure/skip. Includes same-branch peer, cross-tenant/role rejection, corrupt binding with valid digest, duplicates, missing references, malformed synthetic content and byte length, backup validation, two branch domain scope fixture, actual JSON HTTP dispatch with account reassignment revoking old session. First targeted HTTP run was rejected because test omitted synthetic:true on assignment; fixture corrected, application guard retained.
- Second branch is a synthetic domain actor fixture, not an authenticated second branch account. A tenant without branches, export scope matrix and profile feedback are not newly verified. Formal DG-15 remains partial.
- One additional Playwright scenario prepared, NOT RUN. Target 848 = 575 local + 224 browser + 7 rich + 42 PG. No production build, PostgreSQL integration, formal UAT, independent audit, or Windows cumulative QA executed. No dependency, schema, API shape, financial engine or role policy changes.
