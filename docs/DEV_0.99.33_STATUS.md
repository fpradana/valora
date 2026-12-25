# DEV 0.99.33 — Customer Context & Workspace Decomposition

Baseline: DEV 0.99.32. Synthetic development only; no production or regulatory clearance.

## Implemented
- Extracted dashboard and exchange cards into `app/components/workspace-dashboard.jsx`, login and generic editor into `workspace-editors.jsx`, customer history and review customer context into `customer-context.jsx`. Shared client is explicitly passed to the form dialog, preserving operation recovery and guard behavior. `valora.jsx` reduced from 110002 to 90158 bytes (18.04%); this is not a runtime bundle-size measurement.
- Review context now loads automatically from the existing scoped customer and KYC GET endpoints. Parallel pair uses the same abort signal; no mutation or automatic review decision. It is a current profile, not a historical transaction snapshot. Existing review context projection retained; additional UI response validation rejects malformed profile/document totals. Retry is GET-only.
- Customer transaction history uses `useScopedRead`, encoded IDs and allowlisted query filters, validated pagination, exact amount strings, and response identity isolation. Filter input and requested filter remain separate; the requested filter is retried even if the editable filter has since changed. The previous result is hidden during a new read or an error, rather than implying stale records match the new filter. Empty and no-results states are explicit. No free-text filters are persisted in route URL or storage.
- Previous browser review-context scenario now waits for data automatically, without clicking a load button. Added one browser scenario for direct history URL, malformed response, GET retry and no writes.

## Verification
- `npm test`: 500/500 pass, zero failed/skipped/cancelled/todo (six new tests, 494 existing retained). Evidence `test-results-dev9933.txt`.
- Syntax parse 83/83 app files; browser script syntax check passed. Checked extracted components and workspace for unresolved local identifiers with TypeScript no-resolve diagnostic subset, not a full TS build.
- Target cumulative QA: 751 = 500 local + 202 browser + 7 rich + 42 PostgreSQL; 251 unrun. Browser scenario added but not executed. Next/React dependencies not installed here. Actual rendering, production build, PostgreSQL, formal UAT, security audit still pending. Last fully verified Windows baseline remains 0.99.5.

## Boundaries / decisions
- No dependency, database, API contract, financial engine, role, or route-tree changes. No native router transition conversion in this checkpoint; preserve existing navigation until browser integration is verified. Shared workspace still owns much of business UI and lifecycle. No global completion claim.
- Review context remains informational; no policy change to approval eligibility. Cancellation suppresses obsolete client responses, not guaranteed server computation cancellation. No storage of new identity data.
- Further work: native router transitions with actual browser proof; separate wizard and remaining workspace views; route-safe filter persistence; cross-tab recovery; visual UX audit; PRD and SINTA parity re-audit.
