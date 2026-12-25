# DEV 0.99.5 — Import safety & shared form hardening

Simulation only. Source baseline DEV 0.99.4, Windows full cumulative QA 515/515 verified (313 unit + 154 browser + 7 rich + 41 PG). Same-run QA ID 169b1bee94594b2087cfb242e906a292; report 2026-12-06T08-46-03-458Z.zip. No production approval.

## Implemented delta

| Change | Trace / rationale | Evidence |
|---|---|---|
| Shared staged CSV/XLSX reader for transaction, CIF and opening stock | PRD FR-04 / import workflow, SINTA manual pp18–30, 38–47, 106–110; audit format discrepancy; preserve existing 1 MB and extraction/row limits | `src/import-read995.mjs`; 7 parser tests PASS; existing security guards preserved |
| Explicit transaction batch selection; no fallback after file/consent change, invalid preview or missing active ID | Avoid accidentally confirming unrelated saved batch; previous data retained in history, no API contract change | selection test PASS; new Playwright regression prepared, NOT_RUN |
| Batch metrics display em dash with no selected batch; label scope and history selection | Avoid false zero statistics, make action context explicit | source inspection, JSX syntax PASS; actual browser pending |
| CIF/opening-stock invalidate prior preview on new preview attempt, including failed validation; disable history/loc selection and attachment fields during pending operations | Prevent stale confirmation and conflicting inputs while pending | source inspection, JSX syntax PASS; existing positive browser cases retained, runtime pending |
| Shared modal calendar date and optional-select semantics | PRD field validation, UX quality; strict ISO dates already defined by calendar helper | 2 additional unit tests PASS |

No dependency, migration, financial calculation, server authorization, idempotency, API, or reporting-policy changes. Existing history confirmation remains explicit and is server-authorized. The reader localizes encoding, I/O and workbook parser failures; deterministic first-party normalizer errors remain as authored. API errors remain separate and authoritative. The original XLSX security gate is executed before the parser. No blanket suppression of errors or relaxation of file/security rules.

## Evidence
- Local unit/HTTP regression: 323/323 PASS (10 new), no skips/failures, `test-results-dev995.txt`.
- All 8 JSX components syntax PASS, `syntax-results-dev995.txt`; Node syntax checks on modified runner/helper/release gate PASS. Syntax is not a production build/typecheck.
- All 177 previous-version screenshots reviewed at contact-sheet scale, indexed in `VISUAL_REVIEW_DEV_0.99.5.md` and `VISUAL_INDEX_DEV_0.99.5.txt`; no new React app screenshots rendered. This is visual triage, not detailed acceptance of every screen.
- New Windows cumulative target: 526 (323 + 155 + 7 + 41). Production build, full TypeScript, real Playwright (including new check), PostgreSQL integration, migration/restore and scale NOT_RUN for 0.99.5. No Next.js dependencies installed in builder; previous run not inherited.
- Formal UAT 218 NOT_RUN; historical parity register (114 PARTIAL, 33 POLICY_BLOCKED) unchanged. All D-01–20 remain OPEN; security/production gate locked.

## Remaining
This increment is a focused checkpoint, not application-wide UX completion. Still pending detailed per-field/role audit, backend error-code mapping, date-range and other cross-field rules, session/network recovery, screen-reader/zoom, full screenshot review at native resolution, 188-step formal parity, security audit, and operational/regulatory sign-off. Continue using `PROJECT_CONTEXT_REGISTER_DEV_0.99.4.md` for source documents and `FORM_UX_AUDIT_DEV_0.99.3.md` for open work.

Windows: extract to fresh folder; `npm.cmd install`; `npm.cmd pkg get version` (0.99.5); `.\RUN_PG_ALL_QA.cmd`. Send matching full-stack ZIP, both SUMMARY JSON and PostgreSQL/scale logs. Keep local operational data unchanged; use only disposable synthetic QA databases.
