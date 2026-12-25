# CP48 — iterations 155–159 (partial rehearsal, release blocked)

Derived from exact CP47 ZIP. No production activation, static demo changes, pricing formulas, settlement balances or HPP rules modified.

| Iteration | Delivered | Boundary |
|---|---|---|
| 155 | Explicit invoice read and KYC submission/withdraw routes; advanced review paths for correction cases, KYC requests, documents and merges. | Other unclassified endpoints still fail closed. |
| 156 | Shared workspace checks and hides exchange create/resume actions when the current permission snapshot does not allow editing; conditional grant explanation on governance preview. | Not universal form/button visibility; no browser execution. |
| 157 | Conditional Admin exchange navigation grant, preserving existing legacy capabilities outside this path. | Editor, own valid open shift, access to journal, rates and customers required for navigation. Permission state is projected at login/me; server validates each command. Provisioning an Admin shift is still a synthetic rehearsal fixture, not an operator UI workflow. |
| 158 | Independent review of correction cases with accounting.approve; verifies financial records remain unchanged. KYC review uses kyc-review.decide and existing branch scope. | Correction approval remains APPROVED_PENDING_POLICY; final HPP, general ledger posting, reversal and regulatory policy are deliberately not invented. |
| 159 | Full unit/HTTP suite plus source syntax check; migration canonical collection constraints and replay-safe identity check remediation. | Static migration validation only; no actual PostgreSQL, Next.js build or browser UAT. |

### Security invariants

- Advanced review routes resolve the canonical collection and exact record ID; duplicate or cross-tenant/branch records are denied. Correction cases are additionally location-scoped, as before. KYC records are branch-scoped under the existing domain policy, not forcibly assigned a location.
- Independent reviewer (maker != actor), Editor and explicit advanced permission are required in addition to existing domain role and lifecycle checks. No new role grants for KYC/accounting. Admin still cannot settle or hand over solely by exchange permission.
- Invoice and preview read require journal permission and canonical transaction scope. Existing domain permissions and draft ownership constraints still apply. Unknown suffixes denied.
- CP48 doesn't switch rehearsal on by default. No Super Admin operational login or role impersonation. No general arbitrary-role grant.
- SQL migration runner replays all numbered migrations. Historical canonical collection checks must include the entire current collection set to avoid rejecting persisted permission data during replay. CP48 aligns those existing checks with codec and makes permission_record_binding drop/recreate-safe; string identity checks and COALESCE reject null/missing identity. This is source/plan evidence only, not proof of DB execution.

### Evidence

- closure.log: new tests (route matrix, UI grant projection, invoice scope, KYC, correction non-mutation, HTTP dispatch).
- initial-full-regression.log: initial full run before migration/contract remediation.
- remediation.log and invoice-migration.log: intermediate targeted checks; old invoice migration expectation fixed after remediation run.
- intermediate-full-regression.log: intermediate run, launched before last historical assertion was corrected.
- full-regression.log: final full regression after all code/test fixes.
- syntax.log: final source syntax result.

Two older tests were updated for deliberate invoice route support and still check unknown/invalid route denial. One invoice migration test now asserts both the existence of the original migration and discovery of 0024. Migration tests were not weakened.

### Release gate still open

1. Inventory all remaining endpoint/action gaps, including command recovery, compound module dependencies, compliance, reporting and KYC document workflows; verify explicit authorization and cross-tenant/scope rules rather than blanket access.
2. Complete all-module visual permission states in Classic, Purity, Aura and browser-test direct URLs, wizard restore, session revocation, expired session, multi-tab, mutation recovery, negative permissions and shift setup.
3. PostgreSQL: run fresh and repeat migration with permission records, test constraints on malformed IDs/tenant and persistence across restart; rehearse concurrency and policy revision with actual DB. Do not run against production data.
4. Install locked dependencies, build Next.js, run browser QA, then end-to-end UAT. Super Admin remains governance-only until operational authorization is migrated.
5. Decide and validate accounting chart of accounts, costing and reversal policy with the business before implementing final posting. No release-readiness percentage implied by passing unit tests.

### Final execution result

- `node --test --test-concurrency=4 tests/*.test.mjs`: 1,367/1,367 tests passed; 0 failed, skipped or cancelled.
- Source syntax: 733/733 passed. Node.js v22.16.0.
- The final full suite includes unit tests and internal HTTP dispatch, not external browser or live PostgreSQL QA.
