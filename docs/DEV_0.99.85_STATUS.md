# VALORA DEV 0.99.85 — Local MFA foundation

Baseline: DEV 0.99.84 (Windows automated QA 1055/1055, per previous run review). This is a cumulative candidate, not a production release.

## Implementation
- Local API-only opt-in TOTP, HMAC-SHA1, 6 digits, 30 seconds, +/-1 time step. Monotonic last accepted step rejects replay including the enrollment verification step.
- Enrollment begins with a valid authenticated session, its binding and password; confirmation is bound to the same session digest, credential version, 5-minute expiry and maximum five unsuccessful attempts per enrollment.
- 20-byte random authenticator secret encrypted using AES-256-GCM with account/tenant AAD. Configure a separate random 32-byte key as `VALORA_MFA_KEY_HEX` (64 hex characters). Do not reuse a demo key, persist it in Git, include it in evidence, or enable this on existing operational accounts. Missing/wrong key fails closed for enrolled users. Key rotation and secure custody remain open.
- Eight 128-bit randomly generated recovery codes returned once at confirmation. Persist only keyed HMAC digests; each recovery code is consumed in the same write transaction as session creation. Recovery code is a second factor, not a password reset or administrator recovery mechanism.
- Successful enrollment and disabling MFA revoke all account sessions. Disabling requires password, valid session binding and fresh TOTP. Persona login cannot bypass enrolled MFA. Existing unenrolled accounts remain compatible.
- Audit events MFA_ENROLLED, MFA_RECOVERY_USED, MFA_DISABLED contain account metadata only, not factor secrets. Login throttle applies to invalid factor attempts. This is not comprehensive authentication audit coverage.
- State stored in optional account payload fields, not a new relational table or migration. PostgreSQL canonical/projection behavior for these new fields and events has not been verified.

## Local API contract (synthetic isolated JSON data only)
All paths under `/api/v1/`, POST JSON. For enrollment/disable include valid `valora_session` cookie and `X-Valora-Session-Binding` returned by login or bootstrap.
- `auth/mfa/start`: `{password}` -> base32 secret, algorithm, period, digits, expiry. Do not log response.
- `auth/mfa/confirm`: `{code}` -> `{ok,recovery_codes}` and session cleared. Save codes securely once; do not log response.
- `auth/login`: `{username,password,mfa_code}` OR `{username,password,recovery_code}` for enrolled users. Never send both factors. Without factor, returns MFA_REQUIRED, no new session cookie. Login with valid factor returns existing session contract.
- `auth/mfa/disable`: `{password,code}` -> `{ok}` and session cleared.

**Do not enroll accounts needed for normal browser QA:** UI has not yet been integrated with MFA. Browser sign-in remains password-only; enrolled accounts require API sign-in until UI is implemented. QA runner explicitly clears MFA key for regular synthetic runs; MFA tests generate their own transient random keys. No migration is required for unenrolled data. Do not downgrade an enrolled database to pre-MFA source; old code would not enforce MFA. Use a fresh disposable database for rehearsal.

## Evidence
- Node targeted: 10/10 PASS, including RFC vector truncation, enrollment constraints, encrypted persistence, replay, recovery, missing/wrong keys, persona denial, disable and independent JSON store rollback/replay.
- Cumulative preflight: 774/774 PASS, zero fail/skipped/cancelled; benchmark, standard seed, rich seed, integrity and cleanup PASS.
- Independent JSON store test covers committed replay and rollback, not simultaneous cross-process MFA or PostgreSQL concurrency.
- Full-stack target: 1065 (774 unit/HTTP, 242 browser, 7 rich browser, 42 PostgreSQL). Build, TypeScript, browser, PG, formal UAT NOT RUN for 0.99.85. Formal UAT 0/218.

## Remaining
Browser login/enrollment/disable/recovery UX, administrator recovery with independent approval, recovery code regeneration policy, idle expiry, comprehensive auth audit, MFA PostgreSQL concurrency and real runtime tests, secret rotation/custody, production configuration and acceptance. Production and non-local access remain blocked. No dependency, SQL schema, financial calculation or role changes. Keep 0.99.84 stable baseline untouched.
