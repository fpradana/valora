# CP34 — accounting/report integrity and early release scope

Iterations 99–101. Based on the exact CP33 archive (not the previously extracted working directory).

- 99: Validate ledger entries before publication, including required identity fields, duplicate IDs and event IDs, simulation-only policy, valid lines, BigInt balance; validate correction queue statuses and independent reviewer metadata. Both themes' shared read boundary (Classic, Purity, Aura) rejects malformed arrays and records; authorization remains server-owned. Existing recovery test fixtures updated to represent valid empty arrays.
- 100: Verify report snapshot receipt before displaying success. Require identity, report code, definition version, effective filter and export permission; v4 requires matching preview hash, metrics, columns and rows. Legacy views may change at save time; explicitly display that difference. Invalid receipt disables further save in the current editor, directs operator to check history before any new save. Applies to active Purity/Aura report workspace; frozen Classic renderer not changed. Existing export policy and immutable snapshot export verification retained.
- 101: Prevent changed report snapshot payload after uncertain outcome through the shared mutation client; identical explicit retries retain their operation key. No automatic retry. Added early release scope and gate checklist. No change to financial calculations, API, database or server RBAC; no new Figma reads.

## Evidence
- Targeted 40/40 including six new tests; syntax 699/699.
- 237 test files in four disjoint sorted stride shards, 310 + 327 + 318 + 311 = 1266 passed. Each exit 0, no failures/skips/cancellations/todo. Gate unit target updated to 1266 without relaxation.
- 37 frozen Classic assets unchanged; ZIP verified. No dependency restore, build, browser, PostgreSQL, hosted/security, actual visual QA or UAT completed on CP34.
- No additional export feature or official reporting claim. No full ledger policy changes. See `V20_EARLY_RELEASE_CHECKLIST.md` for conditional plan, local preview vs hosted closed beta, and actual acceptance gate obligations.
