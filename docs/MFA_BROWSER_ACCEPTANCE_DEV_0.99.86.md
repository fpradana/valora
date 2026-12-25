# MFA-specific browser rehearsal — DEV 0.99.86
Status of all scenarios: NOT RUN. This is a manual acceptance plan, not evidence. Do not run on shared QA or operational accounts. Use an isolated synthetic database, a separate browser profile, local Next.js and a random MFA encryption key kept outside evidence. Avoid screenshots, Playwright traces or logs containing password, TOTP, secret or recovery codes.

| ID | Scenario | Expected result |
|---|---|---|
| MFA-UI-01 | Ordinary unenrolled sign-in | Existing workspace loads, no MFA challenge. |
| MFA-UI-02 | Open Keamanan akun without configured key | Enrollment disabled; no secret shown. |
| MFA-UI-03 | Configured account, wrong password at start | Inline error; no enrollment secret. |
| MFA-UI-04 | Start, cancel, attempt confirmation via originating session | Pending enrollment removed, confirmation rejected. |
| MFA-UI-05 | Start and verify with fresh authenticator code | Recovery screen appears once, old sessions revoked; no workspace available until new sign-in. |
| MFA-UI-06 | Recovery screen, unchecked acknowledgement | Continue disabled; after acknowledgement continue returns to login and codes disappear. |
| MFA-UI-07 | Enrolled user, correct password only | Second factor shown; no authenticated workspace or new session. |
| MFA-UI-08 | Submit malformed factor, then valid fresh TOTP | Local inline validation; valid code signs in. Reusing accepted TOTP rejected. |
| MFA-UI-09 | Switch recovery/TOTP, cancel challenge | Factor cleared, password cleared on cancel; no auth session issued. |
| MFA-UI-10 | Use recovery code twice | First signs in, second rejected; password required each time. |
| MFA-UI-11 | Disable with wrong password or reused TOTP, then correct fresh factor | Invalid attempts rejected, valid disable revokes old sessions. |
| MFA-UI-12 | Tab changes, session expiry, lost response, refresh during enrollment | No automatic security mutation retry; stale session denied; explicit recovery or status check. |
| MFA-UI-13 | Keyboard and narrow viewport | Reachable inputs, dialog focus and close, inline feedback and readable long recovery codes. |
| MFA-UI-14 | Inspect browser storage and URLs | No MFA secret or recovery code persisted by UI. |

PostgreSQL counterpart: independent sessions race same TOTP/recovery code, commit exactly one accepted login, rollback preserves unused code, and verify canonical/projection/audit state. All NOT RUN.
