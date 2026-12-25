# CP45 — iterations 140–144

- 140: explicit offline activation after enrollment, password and fresh TOTP. Super Admin remains excluded from standard login, sessions, MFA management and business routes. Governance session only; one session per account, 15-minute absolute expiry and at most 5-minute idle expiry (no extend endpoint).
- 141: isolated permission login endpoint, mandatory session binding on all protected routes, password/TOTP reauthentication per policy change, replay rejection, existing login throttling, credential/MFA stamp, logout.
- 142: tenant-derived permission read, preview and versioned update; no client tenant or reauthentication flag accepted. Preview is not a guarantee of live grant coverage.
- 143: atomic policy update, revision history, event diff and same-tenant affected-role session revocation using existing JSON storage adapter. History returns latest 50 entries with total count. No secrets in new audit events.
- 144: targeted regression evidence in this directory. Existing build identity retained for compatibility with earlier release gate; this ZIP is CP45, not a production release.

## Scope and operation

Both `VALORA_RBAC_REHEARSAL=1` and `VALORA_SUPER_ADMIN_REHEARSAL=1` are required, simulation only, JSON storage only, no DATABASE_URL. Defaults remain off. Use disposable local data with securely configured MFA key. No default privileged user, no HTTP provisioning. Existing offline `stagePermissionPolicy`, `stageSuperAdmin`, `confirmStagedSuperAdmin`, then `activateStagedSuperAdmin` functions are called by a trusted maintenance process with the service stopped, each within `store.execute(..., true)`. Activation needs a new TOTP step after enrollment. No CLI or UI for provisioning yet. Do not pass passwords on shell command lines or log enrollment/recovery material. A subsequent login requires a fresh TOTP step. Revoke governance sessions when changing rehearsal configuration or importing snapshots; disabling flags blocks requests but does not erase persisted sessions.

## HTTP contract (prefix `/api/v1/`)

| Method | Path | JSON body |
|---|---|---|
| POST | permissions/admin/login | username, password, mfa_code |
| GET | permissions/admin/policy | none |
| POST | permissions/admin/preview | expected_revision, role, proposed |
| PUT | permissions/admin/policy | expected_revision, role, proposed, password, mfa_code |
| GET | permissions/admin/history | none |
| POST | permissions/admin/logout | empty object |

The login returns a scoped cookie and binding. All other routes require that cookie and `x-valora-session-binding`. No arbitrary tenant selector, query parameters, or SuperAdmin self-edit. `proposed` must contain the full role object (`features`, `advanced`) from current policy. Writes require an unused TOTP, correct password and current revision, and reject no-op changes. Policy changes may affect existing CP44 classified runtime actions; other permissions remain staged until implementation. Governance activation does not enable ordinary app login, settlement, handover or bypass maker/checker. The old full-activation readiness guard intentionally remains blocked.

## Limitations

No browser or theme changes. No production build, PostgreSQL runtime, full regression or UAT. No settlement, handover or accounting completion grants. No provisioning UI/CLI or user-facing recovery flow for Super Admin yet. Flags must remain disabled in normal usage. Tests use synthetic data and in-process HTTP dispatch, not an actual deployed network server.

Final targeted result: 103 tests passed, 0 failed, 0 skipped; 6 changed/new JS files passed `node --check`. Runtime Node 22.16.0.
