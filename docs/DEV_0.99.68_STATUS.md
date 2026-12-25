# DEV 0.99.68 — Cross-Tab Consistency, Session & Scope Integrity

Baseline: exact cumulative DEV 0.99.67 archive. Synthetic sandbox only.

## Implemented
- Next workspace obtains a domain-separated HMAC session binding from login or GET me; binding covers session token and actor/tenant/branch/location/role. It is held in memory and transmitted with authenticated requests. It is not an authentication credential. API checks the optional header against the current authenticated scope inside JSON/PG canonical execution and native SQL read snapshot; stale binding is denied before domain dispatch, including logout/password. Cookie auth and RBAC remain authoritative. Legacy API calls without the header remain compatible; old clients are not covered by this additional check.
- Origin-wide opaque revision in localStorage; no account, role, financial values, command keys or payload persisted in that marker. Web Locks serializes Next workspace POST/PUT/PATCH, including login/logout. Revision checked before queued dispatch and after reads; successful or uncertain writes invalidate other initialized tabs. Storage events, focus and visibility changes observe revision; focused authenticated tab also probes me. Invalidation latches, clears local workspace and prevents further API dispatch until explicit document reload. No automatic mutation retry. Same tab can continue after successful publication.
- Capture request epoch before waiting for lock; queued operation cannot migrate to a later session. Scope recovery journal remains tab scoped; reset clears memory, not the persisted recovery keys. Recovery message warns about unsaved edits and checking journal.
- Browser suite adds two same-context cases: logout in peer tab and acknowledged favorite mutation invalidating peer with no duplicate write. These cases are authored, NOT RUN. Release gate target updated.

## Evidence
- 681/681 local tests PASS (669 retained + 12 new), zero failed/skipped/cancelled/todo. Targeted 20/20 includes 8 existing client tests. HTTP test verifies switched cookie blocks stale reads, create, logout, password change and same-user token rotation in JSON. Simulated lock/storage tests do not establish real browser semantics.
- Syntax parsing: 391/391 across app/src/scripts/tests; not full typecheck. Production build attempted, BLOCKED (next not found, exit 127). No dependency installation. Browser 239 NOT RUN, rich 7 NOT RUN, PG 42 NOT RUN, formal UAT 218 NOT RUN (P0 133/P1 85). Automated count 681/969 executed and passed; not production readiness percentage.

## Limitations / decisions
- Conservative origin-wide invalidation: even nonfinancial POST such as previews/favorites can trigger reload in peers. No silent merging or background editor refresh; unsaved edits may be lost after explicit reload. No additional PII or session token stored in cross-tab marker. Web Locks/localStorage unavailable blocks coordinated writes; Chromium/Edge and other browser behavior must be verified.
- Other devices/browser profiles, legacy/API-only clients, direct server updates, crashes or lost revision publication are not coordinated. Focus probes are best effort, not continuous polling; data can become stale between reads. No global duplicate-operation prevention guarantee: existing idempotency and domain checks remain necessary. No new monotonic DB balance version, API clients missing header remain permitted. PG scope check code not executed on PG. A write already sent cannot be cancelled by quarantine. Do not retry unknown outcomes blindly.
- API response adds session_binding; optional request header added. No new dependencies, migrations, financial formulas or role privileges. No Windows QA, production approval or formal acceptance.

## Next
DEV 0.99.69 — runtime integration and release-gate verification: isolated existing dependency install, build/typecheck, real browser QA (including multitab races, reload, session expiration and storage denial), then PG/scale and visual checks, resolve failures before independent formal UAT. Do not treat the unit test count as evidence of production readiness.
