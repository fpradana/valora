# VALORA V2.0 — ChatGPT checkpoint 15

Incremental from CP14; build identity `0.99.139-ui.22` retained. No new Figma context, API endpoint, schema, authorization policy, or financial calculations. All 82 direct Figma contexts retained; rendered parity remains open.

## Batch 42 — KYC field preflight
The shared dialog controller applies synthetic-reference, postal-code and existing length checks to profile submissions, document recording and withdrawal in both edition branches. Existing field validators remain intact. The server remains authoritative for identity metadata, dates, versions, permissions and maker-checker.

## Batch 43 — Scoped customer detail and acknowledged-write recovery
The supplementary KYC read now checks the returned customer ID, profile version, boolean flags and document/request/type arrays before publishing the customer detail. Both edition branches use a common same-customer/same-tab refresh callback after a successful mutation. Ordinary refresh failures preserve the acknowledged outcome, show a read-only retry, and make the stale detail inert. Retry only reads, and is guarded by the current route and session generation before and after the read. Navigation to other customer tabs remains independent. No automatic mutation replay.

## Batch 44 — Synthetic attachment preflight
Purity/Aura attachment upload checks the existing DEMO reference, UTF-8 content, allowed characters, required header, maximum encoded byte length and prohibited long numeric sequences before issuing a request. The local immediate in-flight latch and shared workspace action gate prevent concurrent submission. The frozen Classic uploader retains its existing implementation; shared read recovery and dialog preflight apply to Classic without modifying frozen files. No real document ingestion or changes to storage.

## Verification
- Full unit/HTTP suite: 1145/1145 passed; no failed, skipped, cancelled or todo. Seven additional tests, including helper behavior and source integration assertions. One existing read fixture was expanded to match the actual KYC response contract.
- Targeted regression 26/26 (overlaps full suite). Syntax parsing 650/650. Logs in `docs/checkpoint-v20-15-evidence/`.
- Frozen Classic checked against CP14. No new screenshot, browser run, production build or PostgreSQL test: local runtime dependencies are absent. No Figma comparison in this interaction batch.
- Runtime acceptance still required: exercise all three themes, including same-tab recovery after successful submit/withdraw/document record, rejection of foreign response, explicit read retry after failed refresh, navigation and session replacement, upload double-click, keyboard submit, and pending-review/archived CIF safeguards. Test upload in both native Classic and updated Purity/Aura; attachment preflight is not yet identical across themes. Verify mounted inert state and field errors. Dedicated routes, full KYC registration parity, Classic visual parity and UAT remain open. Do not deploy based solely on these test results.
