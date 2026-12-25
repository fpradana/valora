# CP47 — iterations 150–154 (partial rehearsal)

| Iteration | Delivered |
| --- | --- |
| 150 | Explicit allowlist extension and per-feature level checks, retaining legacy role/scope checks. |
| 151 | Login/me permission snapshot, common workspace mutation preflight and Viewer indicator. |
| 152 | Dedicated editor deep-link checks shared by Classic, Purity and Aura; legacy navigation ceiling retained. |
| 153 | Manager and tightly scoped Teller settlement/handover rehearsal. BNS/BNB created by Admin tested through independent Manager review and financial execution. |
| 154 | 100 targeted tests, 732 source syntax checks, seed/codec round-trip repair. |

CP47 does not implement arbitrary new grants or universal Super Admin access. Policy extension matches explicit paths and levels, then existing domain checks remain authoritative; unmatched routes are still denied. The client is a presentation aid, not a security boundary. Existing sidebar filters from CP41 still intersect legacy capabilities; Admin exchange UI grant is not activated. Not every mutation control is hidden or disabled; selected editor URL and client API mutations are guarded. Some compound workspace dependencies (including invoice, command reconciliation, and KYC review decisions) remain unclassified or limited and may fail in rehearsal. No claim of 17-module end-to-end parity. Governance UI remains unchanged. No new advanced policy keys.

Financial execution requires cash Editor, scoped transaction, and legacy Teller/Manager role. Teller additionally must be maker with original open shift; Manager can execute within existing domain scope. Admin remains denied. Tests cover independent Manager review of Admin-made BNS and BNB, permission downgrade and session revocation, handover blocked before payment, idempotent settlement replay, audit identity, and resulting FINANCIAL_REVIEW / PENDING_POLICY. Accounting approval/posting is not enabled by CP47. No financial formulas changed.

The previous finance roundtrip test failed on CP46 because seed omitted permission_history and permission_policies while codec always created them. CP47 initializes empty collections in seed; baseline and new logs retained. The old route coverage test now uses an extra two segments to test invalid suffixes because single-segment customer/stock detail routes are explicitly recognized. No tests skipped. Build identity unchanged for compatibility.

Mode remains opt-in, disposable synthetic JSON rehearsal only. No dependency installation, Next build, TypeScript typecheck, actual browser QA, PostgreSQL, full regression or UAT performed. Static demo unchanged. Follow CP45/46 provisioning notes; do not expose rehearsal publicly or use real data.
