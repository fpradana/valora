# DEV 0.99.49 — Transaction Detail Mutation Recovery

Cumulative synthetic-only checkpoint from DEV 0.99.48. No production authorization.

## Source and gap
Reopened original manual pp. 112–122 and original PRD FR-15/DG-13. FR-15 requires worklist review, identity/history, TKM, context, invoice, documents, compliance analysis, permitted editing and completion. Manual pp. 114–115 describe date/TKM editing; VALORA still restricts metadata changes and does not silently alter business date or clear indicators. Manual p. 122 describes completion and worklist removal. No live SINTA or official document issuance attempted. `FR15_REVIEW_ACCEPTANCE_DEV_0.99.49.csv` is a targeted source/evidence register; baseline parity statuses and formal UAT remain unchanged. DG-13 not closed.

## Actual changes
- Shared transaction detail formerly chained POST and `openDetail` in one promise; a successful write followed by failed GET was presented as failed save. Confirmed writes now resolve separately from refresh. The dialog closes on acknowledgment; an explicit warning marks detail as stale and disables new detail actions (including review, amend, settlement, handover, cancel, archive, correction, invoice and underlying controls). Back navigation remains available; retry is GET only.
- `openDetail` validates requested ID/shape as before and now optionally rejects versions below the expected minimum *before* setting workspace data/URL. Review/amend/settlement/handover/cancel/archive expect at least old version + 1; correction request does not increment transaction version, so expects at least the existing version. No claim of correction-case visibility from revision alone. Detail component keyed by transaction ID; issue state is local and a new entry fetches detail again. This does not persist the acknowledged minimum revision across navigation/reload; no guarantee for a stale replica after leaving the page.
- Existing command recovery continues to own unknown write outcomes. No POST is replayed by detail refresh. Session expiry remains handled by existing client callback; no changes to authentication, permissions, business logic, API, DB schema, dependency or official rules.

## QA
- Local regression 551/551, 6 new; 87 app source files parsed; browser script and new module syntax checked. New tests cover actual approval and metadata mutation with lost/stale reads, one decision/no financial change, wrong ID, failed/unknown write, scope denial, same/later version and repeated GET failure. One new browser scenario prepared, not run. Target 819 = 551 local + 219 browser + 7 rich + 42 PG. No new visual fixture; no Next build or runtime browser/PG verification. Full Windows QA deferred; last fully verified baseline 0.99.5. Formal UAT 218 remains NOT_RUN.
- Remaining: DG-13, FR-25, full FR-15 indicators/real documents, field-level acceptance, official policy and release gates, native routing, consolidated application QA.
