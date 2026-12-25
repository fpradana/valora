# VALORA V2.0 — ChatGPT checkpoint 11

Incremental from CP10. Build identity remains 0.99.139-ui.22. Focus: interaction correctness on existing customer and navigation surfaces. No API, database, RBAC policy, financial calculation, regulatory filing, or frozen Classic file changes.

## Batch 30 — Customer directory validation

Customer directory filters now validate the existing API contract before submission: blank or at least 3 trimmed search characters, up to 80 characters for nationality/occupation/region, optional valid date ranges and archive-branch code. Errors are associated with individual fields. Search submission is blocked while invalid or busy, including Enter. Existing applied filter, paging, export and URL privacy semantics are unchanged.

## Batch 31 — CIF merge and acknowledged-save recovery

The merge form starts with explicit target and source selection rather than preselecting two arbitrary CIFs. Source options are restricted to a different active CIF of the same type and branch, using only the already scoped directory response. Invalid/duplicate options and invalid reason are checked locally. Changing the target clears source selection; a fresh server preview and fingerprint are still required. Stale or blocked preview responses disable submission until a new comparison is obtained. No change to maker-checker, archival, identity or profile selection rules.

The directory create-CIF and request-merge callbacks separate successful mutation from the subsequent directory read. If the latter fails, the modal can close as a successful save and the existing acknowledged-error feedback exposes a read-only retry. Create and merge controls are blocked while the directory is in an error state. Session expiry, scope changes and cancellation still propagate. This covers these two directory mutations only, not a comprehensive audit of all write/refresh sequences.

## Batch 32 — Workspace search keyboard interactions

Purity/Aura workspace menu search now supports Up/Down traversal, returning to search from the first result, Home/End on results, Enter on a single match, Escape without native search reset, and a screen-reader result count. IME composition is not intercepted. Existing permission-filtered matches and guarded navigation callback remain authoritative. Multiple matches require selecting a result; no navigation is guessed.

## QA and acceptance

- `npm test`: **1119/1119**, 0 failed, 0 skipped, full available Node unit/HTTP suite (31.1 seconds). Historical counts are not substituted for this run.
- Targeted regression: 108/108, includes 7 new tests and frozen Classic hashes. Expected full release unit count increased by 7 from 1112 to 1119, verified against actual full run.
- Source syntax: 642/642 (global TypeScript via NODE_PATH, Node VM parser). No CSS edited.
- Evidence in `checkpoint-v20-11-evidence/`.
- Next/React/Playwright/PostgreSQL runtime dependencies are not installed. Build, browser QA, database integration and actual visual parity remain UNVERIFIED. No new Figma context reads: this batch addresses interaction gaps using existing design and server contracts. Existing 82 CONTEXT_READ references retained.
- Windows follow-up: verify CIF filters and Enter; select merge target/source, change target, stale-preview recovery, invalid reason, successful write with failed GET followed by read-only retry; test keyboard search and focus on both themes. Confirm Classic shared controller changes do not regress existing interactions. Full registration/KYC field persistence, dedicated routes, remaining exception states and approved business rules are still open. Do not infer production readiness from unit results.
