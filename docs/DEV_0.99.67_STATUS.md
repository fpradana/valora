# DEV 0.99.67 — Navigation Runtime Hardening & Pre-UAT Readiness

Baseline: exact DEV 0.99.66 cumulative archive. No new dependency, API, permission, database schema or financial calculation. Synthetic environment only.

## Changes
- Per-flight 15-second timeout, cleared on commit/cancel and restarted for each queued navigation. Stale callbacks cannot expire a different flight.
- Unacknowledged timeout, unexpected live location, native write/stamp errors and history traversal during a pending transition enter a latched fault. No further controller route requests or acknowledgements accepted, queued work discarded. A late Next operation may still alter URL, but cannot be accepted as a valid local route while quarantined.
- Fault recovery view replaces interactive workspace. User may perform a full document reload or go to dashboard. Dirty/blocked/pending mutation flags are captured when fault occurs; confirmation required for recovery when flagged. Existing beforeunload guard retained and includes active native transition. This does not preserve unsaved drafts that existed only in memory or cancel an underlying Next request or in-flight mutation; check journal after recovery.
- Equivalent query encoding is accepted without changing duplicate parameter order. Live location rechecked before annotating history. Failed queued write and metadata annotation errors handled without escaping the observer.
- Prioritize safety over seamless navigation: Back/Forward during an in-flight native route is quarantined instead of speculative rollback. Idle history behavior and authorization unchanged. No cross-tab coordination added; cross-tab changes remain a separate risk.

## Evidence
- Targeted controller regression 17/17 (8 retained + 9 new).
- Full local suite 669/669, zero failed/skipped/cancelled/todo. Syntax parse 389/389, not a typecheck.
- Production build attempted: BLOCKED, exit 127, next executable missing. No dependency installation; browser/React runtime, typecheck, rich dataset, PostgreSQL and visual QA NOT RUN. Existing 237 browser cases retained; new manual fault scenarios prepared, not counted as executed automation.
- Automated target 669 + 237 + 7 + 42 = 955. Formal UAT 218 (P0 133, P1 85) all NOT_RUN. PRD trace 47 rows: 39 DOMAIN_TRACE_ONLY, 4 PARTIAL_LOCAL_EVIDENCE, 3 FOCUSED_LOCAL_EVIDENCE_PARTIAL, 1 TARGETED_MONITOR_VALIDATION. No status upgraded to formal acceptance.

## Next
Native router real-runtime gate remains mandatory: install existing dependencies in an isolated environment, build, typecheck, run browser suite and targeted fault scenarios, then independent PG/scale/visual/security tests. Cross-tab/session/scope consistency and production policy gaps still open. No production authorization. Windows QA not executed per prior direction.
