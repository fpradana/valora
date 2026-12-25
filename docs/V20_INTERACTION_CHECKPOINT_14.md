# VALORA V2.0 — ChatGPT checkpoint 14

Incremental from CP13. Build identity `0.99.139-ui.22` unchanged. No new Figma context, database schema, API endpoints, authorization policy, settlement calculations or regulator behavior. All existing 82 directly inspected design references retained; visual acceptance remains open.

## Batch 39 — Settlement preflight

The shared shell applies `settlementFormPresentation` to the existing `Catat pembayaran aktual` dialog before opening it in either edition branch. Existing field validators are preserved. The amount must be a positive integer no greater than the original remaining allocation. For cash received and change, the nonnegative integers must satisfy received minus change equals actual payment, with exact BigInt arithmetic. The reference is required and limited to the server's existing 200-character bound. Invalid opening allocation context fails closed. The original request payload and server checks are unchanged. This is not a new settlement approval or balance check.

## Batch 40 — Stale modal lifecycle

An explicit `STALE_VERSION` response invalidates the current modal token in the common controller. Repeated submissions of that token are rejected before reaching its write handler, even if a field change would normally clear an error. Closing and reopening yields a new token; the user must first reload the underlying record. Existing server version checks remain authoritative. Purity/Aura already render their stale-record warning; Classic's frozen dialog receives the error through the shared controller. Frozen Classic presentation files have not been changed.

## Batch 41 — Session-aware transaction detail recovery

An acknowledged write still triggers only a follow-up read, not a repeated write. Detail recovery now propagates abort, HTTP 401 and SESSION_SCOPE_CHANGED rather than treating those as an ordinary stale-detail refresh. Existing session handling remains in control. Ordinary read failures retain the existing recovery message and retry behavior.

## Verification and limits

- Full unit/HTTP suite: 1138/1138 passed, 0 failed/skipped/cancelled/todo. Seven new tests; release evidence target updated accordingly.
- Targeted regression: 28/28 (overlaps full suite). Source syntax: 648/648 using installed global TypeScript for syntax parsing. Logs in `docs/checkpoint-v20-14-evidence/`.
- Frozen Classic file and bundle comparison against CP13 included. No browser, Next.js production build, PostgreSQL or live Figma comparison was executed; dependencies remain unavailable locally.
- Local runtime acceptance: test bank and cash settlement in all three themes with synthetic data, invalid and partial amounts, over-allocation, incorrect change, stale versions, double click/Enter, and session expiration following a write. Check network evidence for zero repeated mutation requests after stale rejection and verify the correct scoped read. Reconfirm mounted field-level messages and focus, dialog cancellation, and unchanged accounting results.
- Dedicated settlement/exception routes, full customer-detail KYC lifecycle, Classic visual parity and formal UAT remain open. Do not treat the current package as approved for production.
