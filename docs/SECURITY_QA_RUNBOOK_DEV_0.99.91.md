# DEV 0.99.91 — Dedicated Security QA Runbook

## Windows checkpoint (synthetic local only)
Extract the new ZIP into a fresh folder. Do not use real customer data, actual company credentials, or an existing operational database. Ensure PostgreSQL is running on loopback and the maintenance account may create/drop databases.

```powershell
npm.cmd install
npm.cmd pkg get version
.\RUN_PG_ALL_QA.cmd
.\RUN_SECURITY_PG_QA.cmd
```

Expected version: `0.99.91`. If Chromium is unavailable, install the test browser using `npx.cmd playwright install chromium`, then rerun the applicable QA command. Run the two commands sequentially, not simultaneously. Each asks for PostgreSQL maintenance credentials separately. They must both succeed. The regular gate remains compatibility-mode regression (812 unit/HTTP + 242 main browser + 7 rich + 42 PostgreSQL = 1103). The second command exercises a separate disposable PostgreSQL DB and production Next.js build with required binding, random per-run MFA encryption key, 900s absolute TTL and 60s idle deadline. The reduced TTL is a synthetic QA choice, not an approved production setting. No regular QA case was removed.

The dedicated security gate requires 12 HTTP and 4 browser named cases plus all 13 lifecycle stages, exact version, run ID, configuration and database naming. Failure is fail-fast: subsequent cases remain NOT_RUN, and cleanup still runs. A successful dedicated run is not production acceptance. Regular and dedicated run IDs are intentionally independent. Total runtime target when both pass: 1119 cases, excluding lifecycle stages. Formal UAT remains 0/218.

## Evidence to return
From the new DEV 0.99.91 folder, send the matching run directories (ZIP) from `QA_RESULTS`, `QA_PG_RESULTS`, `QA_PG_APP_RESULTS`, plus only `QA_SECURITY_RESULTS/<run>/SUMMARY.json` (or ZIP containing that summary). Check the summaries contain 0.99.91. Standard three must match their run_id. The dedicated run has its own run_id. No passwords, .env.local, database dump, session cookies, bindings, MFA secrets, recovery codes, grants, key material, or screenshots of security screens. The dedicated runner intentionally omits raw logs, screenshot, video and trace recording; only fixed case/stage names, sanitized assertion messages and status are recorded. A failed stage may require a local diagnosis because raw child-process logs are not retained. If cleanup fails, the summary identifies the exact randomly-created disposable DB; inspect it locally before any manual removal. Never drop an existing working DB.

## Named HTTP security cases
1. Strict binding: missing/wrong proof and valid directory read, persona disabled.
2. Idle extension: passive reads do not renew; explicit renewal cannot extend absolute expiry.
3. Enrollment scoped to original session; other session cancellation has no effect; originating session cancellation prevents later confirmation.
4. Enrollment revokes prior sessions.
5. Password-only denial; fresh TOTP success and replay rejection; status redaction.
6. Two simultaneous recovery-code logins: one HTTP 200 and one 401 MFA_INVALID, subsequent replay denied.
7. Role separation and cross-tenant denial against enrolled MFA account.
8. Admin request, reviewer metadata, Owner approval and target-session revocation; no password-only bypass.
9. Invalid grant, setup once, two simultaneous completion requests (one 200, one 409 MFA_RECOVERY_INVALID), replay and old recovery codes denied.
10. Regeneration invalidates codes and sessions.
11. Disable MFA revokes sessions.
12. Real idle expiry (at least 62 seconds), directory read and renewal denied.

JSON rehearsal uses the same 12 cases on an actual isolated local HTTP server, but the directory path is handled by JSON rather than PostgreSQL native SQL, and its parallel requests do not prove simultaneous database transactions across PostgreSQL connections. The JSON evidence cannot satisfy the security gate.

## Browser scenarios
- Enrollment via actual account security UI; required-field error, TOTP confirmation, codes appear once, acknowledgement required, no secrets in URL/storage.
- MFA challenge, missing-factor inline validation, workspace unavailable until valid TOTP login.
- Recovery-code login, explicit idle-extension UI.
- Admin submits, Owner approves in distinct browser contexts, grant one-time acknowledgement, target uses grant and new authenticator, new recovery code login.

Not covered in this suite: all manual acceptance variants (network response loss, crash durability, concurrent multi-instance production deployments), PostgreSQL offline key rotation, privileged account recovery, full failed-auth audit, external key management and production incident handling. Do not promote release or formal UAT based only on these tests.
