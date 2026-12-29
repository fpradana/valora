# CP110 — Hosting Runbook (synthetic-data target)

Status: **BLOCKED — no authorized hosting target.** No account, persistent
PostgreSQL, DNS/certificate, or secrets have been provided. Nothing in this
runbook authorizes purchasing services, production deployment, or real data.
All steps are provider-neutral; fill in the exact owner inputs (§8) first.

## 1. Hard code guards (verified in source, fail-closed)

- `src/storage-config.mjs`: remote deployment (Vercel detected) is accepted
  **only** as preview: `VERCEL_ENV=preview`, `VALORA_STORAGE=postgresql`, and a
  strictly validated `DATABASE_URL` (postgres scheme, host/user/db present, no
  query overrides for host/user/password/database). Anything else — including
  `VERCEL_ENV=production` — throws `RemoteStorageConfigurationError`. Remote
  never falls back to filesystem JSON.
- `src/request-security.mjs`: preview requests require HTTPS, `Host` matching
  the URL host, origin exactly in `VALORA_PREVIEW_ORIGINS`, and corroborating
  `x-forwarded-host`/`x-forwarded-proto` if present. Non-GET requires
  same-origin `Origin` + `Sec-Fetch-Site: same-origin`.
- `src/auth-policy9983.mjs`: `VALORA_MODE=production` is code-disabled
  (`DEMO_ONLY`); only `simulation` runs. Persona login is disabled when session
  binding is `required` or `VALORA_ALLOW_PERSONA!=1`.
- Consequence: today's deployable target is a **synthetic preview**, not
  production. Production hosting needs a deliberate code + policy change
  (owner decision, CP114), not just infrastructure.

## 2. Environment contract (names only — never commit values)

| Name | Required | Value rule |
|---|---|---|
| `VERCEL` / `VERCEL_ENV` | remote only | Set by platform; must resolve to `preview` (see §1). On non-Vercel hosts these are unset and remote guards do not engage — do not expose such a host publicly without equivalent guards + owner approval. |
| `VALORA_STORAGE` | yes (remote) | `postgresql` |
| `DATABASE_URL` | yes | Managed PostgreSQL URL, TLS per provider; secret-store only. |
| `VALORA_PREVIEW_ORIGINS` | yes (preview) | Comma-separated exact HTTPS origins, e.g. the deployed preview origin(s); no wildcards, no paths. |
| `VALORA_MODE` | yes | `simulation` (only accepted value). |
| `VALORA_SESSION_BINDING_MODE` | yes | `required`. |
| `VALORA_SESSION_TTL_SECONDS` | optional | Integer 900–28800 (default 28800). |
| `VALORA_IDLE_SESSION_SECONDS` | optional | Per auth policy bounds; set explicitly for hosted target. |
| `VALORA_MFA_KEY_HEX` | if MFA used | Secret-store only; rotation via `VALORA_MFA_LEGACY_KEY_HEX` / `VALORA_MFA_PREVIOUS_KEYS_JSON` (≤8 previous). |
| `VALORA_DEMO_PASSWORD` | seed only | Synthetic seed password; rotate/remove after seeding; never a real credential. |
| `VALORA_ALLOW_PERSONA` | must be unset/`0` | Persona login stays disabled on hosted target. |
| `VALORA_DATA_DIR` | no (remote) | JSON-mode local only; irrelevant and must not be relied on remotely. |
| `PORT` | platform | Injected by host; app binds loopback behind platform TLS. |

QA/rehearsal variables (`VALORA_QA_*`, `VALORA_PG_*_CONFIRM`,
`*_REHEARSAL`, `VALORA_TEST_DATABASE_URL`) must **not** be set on the hosted
target.

## 3. PostgreSQL + migrations

1. Provision persistent managed PostgreSQL (owner account, §8); least-privilege
   app role; TLS required; automated provider backups enabled.
2. Set env (§2) in the platform secret store — never in repo, logs, or chat.
3. Apply migrations `migrations/0001_*.sql` … `0025_*.sql` in order via
   `npm run db:migrate` (`scripts/migrate.mjs`, uses `DATABASE_URL`; refuses
   quarantined DEV 0.13 databases). Run once per deploy, before traffic;
   re-running must be idempotent — verify on a disposable copy first.
4. Seed **synthetic data only** (`npm run seed:demo`); no real customer,
   transaction, or credential data at any point.
5. Verify integrity: `npm run db:integrity` against the target (read-only
   checks) and record output in the CP112 hosting evidence.

## 4. Deploy (provider-neutral)

1. Build from the exact candidate commit (`npm ci && npm run build`, Node ≥22.9).
2. Deploy as preview-class environment; confirm platform injects
   `VERCEL_ENV=preview` (or stop — see §1 non-Vercel warning).
3. Set `VALORA_PREVIEW_ORIGINS` to the exact deployed HTTPS origin; redeploy
   if the origin changes (preview URLs rotate — pin a stable alias/domain).
4. TLS: platform-managed certificate for the pinned domain; HTTP redirects to
   HTTPS; HSTS at platform edge. DNS record + domain ownership: owner (§8).
5. Smoke: `GET /api/v1/health` → 200 with expected `version`,
   `storage=postgresql`, `mode=SIMULATION_ONLY`, session-binding required.
   Foreign `Host`/`Origin` must be rejected (403).

## 5. Health, logging, operations

- Health: `GET /api/v1/health` is the liveness/readiness probe; alert on
  non-200 or version/storage mismatch after deploy.
- Logs: platform stdout/stderr. API errors carry `correlation_id`; remote 500s
  log only the correlation id (no payloads/secrets). Never log env values,
  `DATABASE_URL`, tokens, or MFA material. Set retention + access control on
  the log sink; treat logs as sensitive.
- Auth: username/password (+MFA where enrolled); session binding required;
  verify login/logout, role isolation, tenant isolation on the target
  (CP112 hosting checks).
- Rate/abuse: platform firewall/WAF in front; app guards are not a substitute.

## 6. Backup, restore, recovery

- Primary: provider automated PostgreSQL backups + point-in-time recovery;
  record retention and test a restore into a **separate** database before
  accepting CP110. Verify restored health + `db:integrity` + row/checksum
  spot checks; then destroy the restore copy.
- `scripts/pg-data.mjs` backup/restore is **local-only** (loopback URL guard)
  and must not be pointed at the hosted database. `scripts/backup-local.mjs`
  is JSON-mode only. Hosted logical dumps, if needed, use provider tooling
  (`pg_dump`/`pg_restore`) from an authorized operator machine, stored
  privately, never committed (repo is public).
- Recovery order: restore DB → re-apply env (§2) → run migrations (§3.3) →
  health smoke (§4.5) → CP112 hosting checks re-run.
- Rollback: redeploy previous candidate commit; migrations are forward-only —
  a schema rollback means restore from backup, not down-migrations.
- Secret rotation: rotate `DATABASE_URL` credentials and MFA keys via secret
  store + redeploy; previous MFA keys only via the documented env names (§2).

## 7. Acceptance

CP110 closes only with deployed-target evidence for the 10 CP112 hosting
checks (`scripts/beta-release.mjs` `HOST_CHECKS`), each PASS with reviewer +
evidence reference. Building or configuring alone is not acceptance.

## 8. Exact owner inputs required (blocker list)

1. Hosting account/provider + authorization to deploy a synthetic preview
   (no purchase without explicit approval).
2. Persistent managed PostgreSQL instance + connection secret (via secret
   store, not chat/repo).
3. Domain/subdomain + DNS control + TLS certificate path (platform-managed ok).
4. Secret values via platform secret store: `DATABASE_URL`,
   `VALORA_MFA_KEY_HEX` (if MFA), synthetic seed password.
5. Decision: preview-class synthetic target now vs. production code/policy
   change first (§1). Production remains NO-GO until CP114 gates close.
