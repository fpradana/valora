# DEV 0.99.83 — Authentication lifecycle & local configuration hardening

Baseline: exact 0.99.82 archive. Last fully verified Windows baseline: 0.99.73, 999/999. No newer Windows evidence received.

## Changes
- Single bounded absolute session lifetime policy: `VALORA_SESSION_TTL_SECONDS` defaults to 28800 seconds, accepts exact decimal integers 900–28800. Invalid values return 503 AUTH_POLICY_INVALID before state access. Both persisted expiry and Set-Cookie Max-Age derive from the issued session's policy. Logout/password change retain Max-Age=0.
- `VALORA_MODE` accepts simulation (or absent for legacy local compatibility); production remains explicitly disabled (503 DEMO_ONLY); other values fail closed (503 AUTH_POLICY_INVALID). This does not enable staging or production.
- Required binding mode refuses persona login even if legacy persona flag is enabled. Compatibility behavior is unchanged. Credential login and authenticated bootstrap remain available.
- QA subprocesses explicitly pin compatibility, simulation and 28800 seconds; health validation checks all three. Version and release target synchronized.
- Existing persisted expiry remains authoritative (not retroactively shortened), sessions are not refreshed by reading data. Existing maximum session cap remains ordered by earliest expiry. Native SQL authentication shares existing authenticate function. No migration or new stored fields.

## Evidence
Six new local tests: exact config bounds; environment/persona policy; absolute expiration boundary and old-session policy; cookie and JSON persistence/logout; invalid config without mutation; strict persona denial and compatibility. Targeted 6/6, cumulative preflight 760/760 (zero fail, skip, cancelled, todo), benchmark, standard/rich seed, rich integrity and cleanup PASS. Syntax parsing of 10 changed MJS files PASS. Next.js, TypeScript and Playwright dependencies missing; no build or actual browser/PG rerun. No formal UAT. Automated target 760+242+7+42=1051.

## Remaining blockers / choices
New session TTL range is a local rehearsal choice, not production policy approval. Reducing TTL does not revoke existing sessions: restart in a disposable environment and revoke/reissue sessions for a clean rehearsal. No idle timeout, MFA enrollment, administrator recovery workflow, secret manager, staging or production deployment implemented. Strict mode has not been accepted in actual PostgreSQL/browser. Existing localhost/production guards remain. No change to financial engine, schema, UI, dependencies or permission matrix. Standard QA uses compatibility, not strict-mode acceptance. No production data.

## Next step
Use fresh 0.99.83 Windows extraction, npm.cmd install, npm.cmd pkg get version, RUN_PG_ALL_QA.cmd. Send matching QA archive and PostgreSQL summaries/logs without .env.local or credentials. No more feature changes recommended until this checkpoint is verified.
