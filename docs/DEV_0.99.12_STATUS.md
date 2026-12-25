# DEV 0.99.12 — Screening context & compliance workflow
Simulation only; source DEV 0.99.11. Last full Windows evidence DEV 0.99.5 (526/526). User deferred Windows QA until a cumulative checkpoint. No production approval.

## Implemented
- Compliance-only GET `screenings/:id/context` with exact tenant, branch and CIF scope, current profile status/version/freshness and identity-expiry hints, document counts, recorded representative/BO flags, current case reason/decision, active AML case counts, latest 20 screening records and full history count. No identity reference, contact, address, attachment content or other CIF. Read-only: no mutation or event. Current context, not frozen historical evidence or a legal decision.
- Screening modal excludes archived CIF and CIF with pending screening. Optional watchlist candidate, filtered to selected CIF tenant/branch and active demo entries, reset upon CIF change. No confirmed-match action without candidate. Server independent review and optimistic version rules unchanged.
- Local worklist filters by CIF/candidate, status, risk and CDD/EDD, result count and reset. Context dialog and retry by reselecting context on read failure. Existing actions retained. No new BO registry or automatic EDD/risk/PEP rules; no changes to financial engine, schema, dependencies or role privileges. Existing underlying migration 0017 is still pending real PG verification.

## Evidence
- 373/373 local Node tests PASS, 0 failed/skipped. Six added tests: scope, history bounds, no raw references or state changes, candidate selection and conditional reset, decision guard, combined filter. Nine JSX files parse cleanly with TypeScript parser (not full typecheck).
- One browser test prepared: optional candidate, screening creation, filter, context view and no further mutation. Browser NOT_RUN. Target 590 = 373 local + 168 browser + 7 rich + 42 PG. Release evidence counters updated. No existing tests removed.
- No actual Next.js build, full typecheck, browser or PostgreSQL execution in this checkpoint. Formal UAT, independent audit and D-01–20 remain open. Feature parity status not upgraded.

## Trace and boundaries
PRD v0.2 FR-04, existing KYC/compliance rules and D-06/D-01 (synthetic only); source review of compliance.mjs, existing KYC and review workflows. Not a new field-by-field SINTA manual audit; no claims of verified legal thresholds or official list integration. Representative/BO flags indicate fields recorded in current approved synthetic profile, not verified relationships or authority. Existing screening decisions remain manual. No production data.
