# DEV 0.99.10 — Review workflow context and guarded actions

Cumulative checkpoint from exact DEV 0.99.9. Last complete Windows evidence DEV 0.99.5 (526/526). User requested deferred cumulative Windows QA. Version 0.99.10 is a development checkpoint, not DEV 1.0 or production approval. No dependencies, migrations, financial-write engine, server permissions or API contracts changed.

## Actual changes / trace

| Manual (SINTA 211 pages) | Implementation delta / limitations |
|---|---|
| 112 worklist | Category (manual TKM candidate and simulation review scenario, not legal threshold), creation timestamp WIB. Return from detail or invoice to previously applied queue filter, sort and page; server clamps invalid page after decisions. Explicit navigation clears origin. |
| 113 detail | Branch/location, creation time, maker, decision reason, human-readable events retaining raw event key. Existing independent review API remains authoritative. |
| 114–115 metadata and review | UI matches independent maker-checker, pending workflow, unpaid/no handover guards for amendment/reject. Approval remains available where backend permits. Immutable financial/date/customer fields and additive-only manual TKM policy retained. |
| 116–117 customer | On-demand read-only current customer/KYC summary using two existing scoped GET requests. Projection drops raw identity reference, document contents and request notes. Current name mismatch/archive notice. Existing history with filters stays in transaction detail. No risk/PEP inference; consolidated screening summary and history-state persistence remain gaps. |
| 118 invoice | Existing preview and download retained; return via detail preserves queue origin. |
| 119 / 170–174 document | Explicit distinction between checklist and customer KYC metadata vs transaction-specific underlying upload. No new vault, attachment association, upload time, uploader, export permission or document preview. |

Reused exact manual excerpts pp112–119, 170–174 retrieved in preceding work and the source-traced DEV 0.99.9 gap register. PRD v0.2, D-01–20 and technical constraints unchanged. No full manual re-execution or live SINTA re-audit. No parity promotion: prior 18 AVAILABLE_SIM, 23 DIFFERENT_CONTROL, 114 PARTIAL, 33 POLICY_BLOCKED; formal UAT 218 NOT_RUN.

## Verification

- 361/361 local Node unit/domain/HTTP regression PASS (6 additional tests; no previous tests removed). Includes real domain scoped reads, unchanged state, projection minimization, mismatched response/network rejection, UI policy and return query tests. See `test-results-dev9910.txt`.
- JSX syntax parse 8/8 using TypeScript parser; syntax only, not build/typecheck. Browser script syntax PASS. One additional Playwright scenario prepared, NOT_RUN (review context, invoice navigation, restored applied queue and zero writes). Target cumulative 575 = 361 unit + 166 browser + 7 rich + 41 PostgreSQL.
- No actual Next.js full-stack/browser/PG/scale/backup verification in this environment. No new visual fixture or rendered screenshot claimed. QA runner release evidence counts updated. No production use.

## Next

Transaction-specific synthetic attachment storage needs separate design and implementation: immutable association to transaction, allowed document type, roles, branch/loket scoping, bounded inert content, hash, audit, canonical storage and typed projection/backfill, backup/restore, masking and retention. Do not reuse KYC metadata as evidence of underlying uploads. Continue visual review with actual browser screenshots at cumulative QA checkpoint.
