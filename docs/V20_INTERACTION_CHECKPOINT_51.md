# CP51 — Admin operator assignment & authorization hardening (iterations 170–174)

Source from CP50. Development hold; no production activation.

## Implementation

- 170: governance-only Super Admin can list active Admin accounts and valid tenant-local branch/location choices, without account secrets or cross-tenant records.
- 171: preview and commit Admin assignment or removal through separate governance API; fresh password and unused MFA code at commit; expected policy revision and assignment version required; role never changes. Commit revokes affected account sessions and records before/after + reason in audit trail. Active shift, draft, submitted/financial-review transaction or unfinished import blocks change. No permission or financial balance changes.
- 172: shared three-theme governance UI adds Assignment Admin tab, field validation, explicit preview, confirmation, uncertain-write reload guard. Admin stock advisory now works only when authorized by the existing own-shift Exchange Editor policy. Legacy unchanged.
- 173: tenant and identity negative tests, assignment isolation, no governance access to business APIs. The broad Super Admin operational activation guard remains closed. No impersonation. No arbitrary cross-role grants.
- 174: full unit/HTTP regression and updated release target, prepared tenth browser scenario for assignment including session revocation, source syntax. Browser actual execution still pending.

## API

- GET permissions/admin/assignments
- POST permissions/admin/assignment-preview, exact body account_id, expected_revision, expected_version, branch, location, reason. Branch/location both null for unassignment.
- PUT permissions/admin/assignment, same body plus password and mfa_code.

All endpoints use the existing governance MFA session, required binding, tenant derived from server session, JSON-only rehearsal flags and local simulation guard. Fresh authentication is performed on the server inside the write transaction, not accepted from an HTTP boolean. Role assignment does not grant permission; configure Admin Exchange and Cash Editor separately. The explicit branch/location limits scope and an active shift is still mandatory for draft execution. A change to an account with pending financial review is intentionally blocked pending accounting policy.

## Local QA

Extract to a new folder with no production data, env or backups. Run `RUN_CP51_QA.cmd` from Windows (Node >=22.9, npm dependencies and Edge/Chromium). The CP51 wrapper uses existing automated JSON, build, TypeScript, standard/rich and RBAC browser suites; optional `-PostgreSQL` adds disposable local PG QA. Results: `QA_CP51_RESULTS/<run-id>.zip`. Use `-PreflightOnly` for initial preflight. See CP50 runbook for prerequisites and safe handling. Inspect evidence before sharing. CP51 runner has not been executed on Windows here.

## Outstanding

Full Super Admin operational access, arbitrary grants across roles, exhaustive UI/endpoint coverage, PostgreSQL actual, production build, browser runtime, UAT, final accounting posting policy. Do not activate rehearsal for real data. Static demo, financial formulas, migration schema and frozen visual bundles unchanged.
