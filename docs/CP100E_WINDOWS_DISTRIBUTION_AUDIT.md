# VALORA CP100E — Windows Distribution Feasibility Audit

- **Checkpoint:** CP100E (Audit & Architecture Recommendation — no installer implemented)
- **Branch:** `work/cp95-cp99`
- **Audited Base SHA:** `0228abb1b99505ace26e21447c6cc5613aba7170` (`0.99.139-ui.22`, baseline CI `52064860032` PASS, PostgreSQL batch gate `52064860098` PASS)
- **Status:** Production **HOLD** / Commercial **HOLD** · CP92 **policy-blocked** · Formal UAT **NOT_RUN**

---

## 1. Executive Summary

VALORA is a multi-tenant, role-segregated Next.js 16 / React 19 web application backed by PostgreSQL (with a local single-process JSON simulation sandbox). It uses zero native C++ Node addons and renders cleanly in standard Chromium/Edge browsers.

**Core recommendation:** Do **not** wrap VALORA in Electron or Tauri. Distribute VALORA as a **pre-built Next.js `standalone` bundle + pinned Node.js LTS runtime**, using **two distinct Windows delivery shapes** aligned to operator topology:

1. **Single-machine evaluation / offline sandbox:** Portable ZIP (or per-user **Inno Setup** installer) launching a loopback-only Next.js server (`127.0.0.1`) and opening the user's browser, with all mutable data stored outside the install directory (`%LOCALAPPDATA%\VALORA\`).
2. **Production multi-user deployment (commercial target):** On-premises **Windows Server** (or Linux container) deployment installed via **WiX Toolset MSI** (enterprise/GPO) or **Inno Setup** (SMB) as a managed **Windows Service** behind a TLS reverse proxy (IIS/ARR, Caddy, or Nginx), connected to a dedicated, centrally backed-up **PostgreSQL 16–19 server**. Workstations access VALORA via browser over HTTPS; **a local desktop PostgreSQL instance is not suitable for multi-user commercial operations**.

---

## 2. Phase 1 — Current Architecture Audit

### 2.1 Next.js Deployment & Runtime Dependencies
- **Framework:** Next.js `16.5.1`, React `19.3.1`, Node.js `>=22.9.0` (verified on `v26.14.0`).
- **Build configuration (`next.config.mjs`):** Sets security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`) and `poweredByHeader: false`. Does **not** currently configure `output: 'standalone'`, meaning runtime deployment today requires the full `node_modules` tree plus `.next`.
- **Native modules:** None in runtime `dependencies`. All 11 runtime packages are pure JavaScript/ESM or font assets (see Section 5).

### 2.2 PostgreSQL Installation & Connection Requirements
- **Fail-closed storage selection (`src/storage-config.mjs`):** `VALORA_STORAGE=postgresql` requires `DATABASE_URL` with no silent fallback to JSON. Conflicting `VALORA_STORAGE=json` + `DATABASE_URL` fails closed.
- **Simulation-only loopback guard (`localPgUrl()`):** `SETUP_POSTGRES.ps1`, `scripts/setup-pg.mjs`, and `scripts/pg-data.mjs` currently restrict connections to loopback (`127.0.0.1`, `localhost`, `[::1]`) and `valora_dev*` / `valora_qa*` database names. Production remote PostgreSQL connections will require an explicit, audited production configuration contract (not enabled in simulation hold).
- **Schema lifecycle:** 25 ordered SQL migrations (`migrations/0001_sandbox.sql` through `0025_staged_superadmin_projection.sql`) plus Drizzle relational projection synchronization (`scripts/migrate.mjs`), verified on PostgreSQL 16 (CI) and PostgreSQL 19.0 (CP100D).

### 2.3 Environment Variables & Secret Handling
- `.env.local` (created by `SETUP_POSTGRES.ps1` -> `scripts/setup-pg.mjs`) stores `DATABASE_URL`, `VALORA_STORAGE`, and `VALORA_MODE=simulation`.
- Optional security variables (`.env.example`): `VALORA_MFA_KEY_HEX` (32-byte / 64-hex key), `VALORA_MFA_LEGACY_KEY_HEX`, `VALORA_MFA_PREVIOUS_KEYS_JSON`, `VALORA_SESSION_BINDING_MODE`, `VALORA_SESSION_TTL_SECONDS`, `VALORA_IDLE_SESSION_SECONDS`.
- **Windows ACL gap:** `scripts/setup-pg.mjs`, `scripts/beta-local.mjs`, and `scripts/pg-data.mjs` write secrets with POSIX `{ mode: 0o600 }`. On Windows NTFS, Node's POSIX `mode` bits do **not** restrict file ACLs — inherited folder permissions apply unless explicit Windows ACLs (`icacls`) or Windows DPAPI / Credential Manager are enforced.

### 2.4 File Storage, Backup & Restore Behavior
- **PostgreSQL mode:** Canonical collections and typed relational projections live in PostgreSQL. `scripts/pg-data.mjs` provides offline logical JSON backup/restore (`VALORA_PG_TRANSFER_CONFIRM=OFFLINE_SYNTHETIC_ONLY`) with SHA-256 verification and overwrite refusal. Production commercial deployments additionally require PostgreSQL-native `pg_dump` / `pg_basebackup` + WAL archiving.
- **JSON sandbox mode:** Stores state in `<VALORA_DATA_DIR>/demo-state.json` with a fail-closed cross-process `writer.lock` (`src/store.mjs`) and atomic temp-file rename + `fsync`.

### 2.5 Startup, Shutdown & Windows Process Management
- `START_VALORA.cmd` and `START_JSON_SANDBOX.cmd` run `npm.cmd run dev` in a foreground console window — unsuitable for non-developer distribution.
- `scripts/beta-local.mjs` and `scripts/beta-web.mjs` already implement strong lifecycle primitives: exclusive `active-launcher.lock` / `launcher.lock`, port availability check, `/api/v1/health` readiness polling, clean `.env` isolation, and optional operator-managed TLS gateway.
- **Windows gap:** `child.kill()` / `SIGTERM` does not cleanly terminate nested Node/Next.js process trees on Windows without `taskkill /PID /T /F` (as used in `scripts/run-qa.mjs`) or a proper Windows Service host (WinSW / NSSM / native service wrapper) that handles `SERVICE_CONTROL_STOP`.

### 2.6 Multi-User & Multi-Tenant Implications
- VALORA enforces strict `Tenant -> Branch -> Location (Loket)` scoping, maker-checker independence, concurrent shift/settlement locking, and immutable audit trails across roles (`Teller`, `Manager`, `Owner`, `Compliance`, `Admin`).
- Multiple operators in a money-changer branch **cannot** run independent local databases; they must connect to one shared, ACID-consistent PostgreSQL database. Therefore, desktop installers on teller workstations are the wrong topology for production.

### 2.7 Existing Packaging Scripts & Launchers
- `.github/scripts/package-cp99e.mjs` produces an audited **engineering source ZIP** (`VALORA_V20_CP99_ENGINEERING_CANDIDATE.zip`, 1,030 allowlisted files, SHA-256 manifest, secret scan). It deliberately excludes `node_modules`, `.next`, and Node runtime.
- Root `.cmd`/`.ps1` scripts (`START_VALORA.cmd`, `SETUP_POSTGRES.cmd`, `RUN_QA.cmd`, `RUN_CP*_QA.*`) are developer/QA launchers, not end-user installers. No Windows installer pipeline currently exists.

---

## 3. Architecture Diagram

```mermaid
flowchart TB
  subgraph EVAL["Tier 2: Single-Machine Evaluation (Portable ZIP / Per-User Inno Setup)"]
    E_B["Local Browser (Edge/Chrome)<br/>http://127.0.0.1:<port>"] --> E_N["Bundled Node.js LTS<br/>Next.js standalone (127.0.0.1)"]
    E_N --> E_D["%LOCALAPPDATA%/VALORA/data<br/>(JSON Sandbox or Local PG)"]
    E_N -.-> E_L["%LOCALAPPDATA%/VALORA/logs"]
  end

  subgraph PROD["Tier 3: Production Multi-User (WiX MSI / Inno on Windows Server)"]
    W1["Teller PC (Browser)"] -->|HTTPS TLS 1.3| RP["Reverse Proxy (IIS / Caddy / Nginx)<br/>TLS Termination & Headers"]
    W2["Manager / Compliance PC (Browser)"] -->|HTTPS TLS 1.3| RP
    RP -->|Loopback HTTP| SVC["Windows Service (WinSW / Service Host)<br/>Bundled Node.js + Next.js standalone"]
    SVC -->|TLS verify-full| PG["Dedicated PostgreSQL 16-19 Server<br/>(ACID, WAL, Daily Encrypted Backups)"]
    SVC -.-> CFG["%ProgramData%/VALORA/config<br/>(Restricted NTFS ACL / DPAPI)"]
  end
```

---

## 4. Phase 2 — Installer Technology Comparison

| Criterion | Inno Setup | NSIS | WiX Toolset (v4/v5) | Electron | Tauri | Portable ZIP |
|---|---|---|---|---|---|---|
| **Install complexity** | Low (clean `.iss` script, wizard UI, silent `/VERYSILENT`) | Medium (low-level macro scripting, brittle error paths) | High (XML + Burn bundle; steep learning curve) | Medium (electron-builder), but high app-packaging complexity | High (Rust toolchain + WebView2 + Node sidecar) | Very low (extract & run; no UAC required) |
| **Runtime dependencies** | Bundles Node.js LTS + Next.js `standalone`; uses system browser | Same as Inno Setup | Same as Inno Setup | Bundles Chromium + Node (~180 MB+ per install) | Requires WebView2 + bundled Node.js sidecar | Bundles Node.js LTS + Next.js `standalone` |
| **PostgreSQL provisioning** | Can detect/configure existing PG or invoke PG silent installer via Burn/exec | Manual scripting; fragile rollback | Best native chaining (Burn bootstrapper + prerequisite checks) | Not solved; still needs external PG or fragile embedded PG | Not solved; still needs external PG | External PG or JSON sandbox only |
| **Upgrade & rollback** | Good (versioned app dir + pre-upgrade hook + backup); manual rollback script | Weak native rollback | Best-in-class transactional MSI upgrade & automatic rollback | Auto-updater (Squirrel/NSIS) — risky for financial DB migrations | Updater plugin — risky for DB migrations | Manual folder swap; trivial rollback by keeping prior folder |
| **Data preservation** | Explicit separation (`%ProgramData%` / `%LOCALAPPDATA%`); uninstall preserves data | Manual scripting | Explicit MSI component rules; never deletes user data | Profile/AppData separation | AppData separation | Risk of user deleting data if stored inside extract folder unless redirected |
| **Security** | Authenticode-signable; minimal attack surface (no bundled browser) | Signable; older plugin ecosystem risk | Enterprise-standard MSI; GPO/Intune/AppLocker friendly; signable | **High CVE burden** (must ship timely Chromium security patches) | Medium (WebView2 patched by OS, but adds Rust IPC boundary) | Unsigned ZIP triggers Mark-of-the-Web / SmartScreen friction |
| **Offline installation** | Full offline support (single self-contained `.exe`) | Full offline support | Full offline support (`.msi` or offline Burn `.exe`) | Full offline support (large installer) | Requires WebView2 Evergreen offline cab | Full offline support |
| **Maintenance cost** | **Low** | Medium | Medium-High (justified for enterprise MSI/GPO) | **High** (Chromium CVEs, IPC, dual runtime) | **High** (Rust + Node sidecar + WebView2) | **Lowest** (best for eval, insufficient for production service) |

### Why Electron and Tauri Are Rejected
- **No desktop capability requirement:** VALORA requires zero native hardware APIs, custom OS hooks, or offline desktop rendering beyond standard HTML/CSS/PDF/XLSX browser downloads already verified in Chromium/Edge.
- **Security & maintenance penalty:** Electron forces VALORA to track and ship Chromium security updates on top of Next.js/Node.js. Tauri still cannot eliminate the Node.js server required by Next.js SSR/API routes, adding a Rust sidecar and WebView2 compatibility matrix for zero functional gain.
- **Wrong multi-user topology:** Packaging a browser shell encourages per-workstation installs, conflicting with VALORA's multi-user shared-database architecture.

---

## 5. Phase 3 — Recommended Architecture by Tier

| Tier | Audience | Recommended Distribution | Storage | Process Lifecycle |
|---|---|---|---|---|
| **1. Developer** | Engineers / QA | Git checkout (`.gitattributes` LF policy) + Node 22+ + `npm ci` | Disposable local PostgreSQL 16–19 or JSON sandbox | `npm run dev` / `run-qa.mjs` / `qa:pg` |
| **2. Single-Machine Evaluation** | Internal reviewers / UAT sandbox | **Portable ZIP** (Phase 1) or **Per-User Inno Setup** (Phase 2) wrapping Node.js LTS + Next.js `standalone` | JSON simulation sandbox in `%LOCALAPPDATA%\VALORA\eval\` (or optional local PG) | Tray/launcher wrapper on `127.0.0.1:<free-port>`, opens system browser, clean shutdown on exit |
| **3. Production Multi-User** | Commercial KUPVA BB branches | **Inno Setup** (SMB on-prem) or **WiX v5 MSI** (Enterprise/GPO) installed on **Windows Server** | Dedicated **PostgreSQL 16–19 Server** (separate host or managed PG) over TLS | Managed **Windows Service** (WinSW) behind TLS reverse proxy (IIS/Caddy/Nginx); workstations use Edge/Chrome |

**Explicit boundary:** A local PostgreSQL instance co-located on a single teller PC is **not** approved for commercial multi-user deployment due to single-point-of-failure risk, uncontrolled workstation reboots, missing WAL/off-host backups, and local OS admin exposure to financial records.

---

## 6. Dependency Inventory (Verified at `0228abb`)

### Runtime Dependencies (`package.json` / `npm ls --depth=0`)
| Package | Version | Role | Native Addon? |
|---|---|---|---|
| `next` | `16.5.1` | SSR, API route dispatch, static assets | No (SWC build-time only; runtime JS) |
| `react` / `react-dom` | `19.3.1` | UI rendering | No |
| `pg` | `8.23.1` | PostgreSQL client driver (pure JS) | No |
| `drizzle-orm` | `0.44.7` | Typed SQL / projection layer | No |
| `read-excel-file` | `9.3.25` | Browser/Node XLSX import parser | No |
| `@fontsource-variable/*` (4) + `@fontsource/ibm-plex-mono` | `5.3.1`–`5.3.2` | Bundled local typography (offline-safe) | No |

### External Runtime Requirements
- **Node.js LTS** (`>=22.9.0`, x64 Windows binary bundled inside the installer/portable package).
- **PostgreSQL 16–19** (external dedicated server for Tier 3 production; optional local instance for Tier 2).
- **TLS Reverse Proxy** (IIS with ARR, Caddy, or Nginx) for Tier 3 multi-user HTTPS.
- **Browser** (Microsoft Edge or Google Chrome on client workstations; zero client install required).

---

## 7. Installation, Upgrade & Rollback Lifecycle

### Directory Layout (Tier 3 Windows Server)
- **Immutable binaries:** `C:\Program Files\VALORA\releases\<version>\` (read-only to service account) + `current` junction/pointer.
- **Mutable config & secrets:** `C:\ProgramData\VALORA\config\` (NTFS ACL restricted strictly to `SYSTEM`, `Administrators`, and dedicated `NT SERVICE\ValoraFX` service account).
- **Logs & backups:** `C:\ProgramData\VALORA\logs\` and `C:\ProgramData\VALORA\backups\` (separate off-host backup copy mandatory for production).

### Fresh Install Lifecycle
1. Verify OS (Windows 10/11 or Windows Server 2019/2022/2025 x64), free disk space, and port availability.
2. Extract versioned `standalone` build + pinned Node.js LTS runtime.
3. Configure service account (`NT SERVICE\ValoraFX`) and apply restrictive NTFS ACLs (`icacls`) to `ProgramData\VALORA`.
4. Prompt/import PostgreSQL connection config and validate TLS + least-privilege DB role (no superuser at runtime).
5. Execute `scripts/migrate.mjs` against target DB; abort install on migration failure.
6. Register and start Windows Service; verify `/api/v1/health` returns HTTP 200 with expected version and mode.

### Upgrade & Rollback Strategy
1. **Pre-flight:** Refuse upgrade if active writer lock or failed health check; take mandatory verified `pg_dump` + logical backup (`scripts/pg-data.mjs`) before stopping service.
2. **Stage:** Extract new version into `releases\<new-version>\` (never overwrite `releases\<old-version>\` in place).
3. **Migrate:** Stop service, run idempotent forward migrations (`scripts/migrate.mjs`), verify relational projection integrity (`scripts/check-pg-integrity.mjs`).
4. **Cutover & Verify:** Point service to `releases\<new-version>\`, start service, verify `/api/v1/health`.
5. **Rollback:** If health or integrity fails, stop service, repoint service to `releases\<old-version>\`, and restore the pre-upgrade database backup if a schema migration ran. Never silently ignore failed migrations.

### Uninstall Behavior
- Stops and removes the Windows Service and `C:\Program Files\VALORA\`.
- **Never** deletes `C:\ProgramData\VALORA\` (config, audit logs, backups) or the PostgreSQL database automatically; displays explicit residual data path to the administrator.

---

## 8. Security Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| **Windows NTFS ignores POSIX `0o600`** | `.env.local`, `DATABASE_URL`, `VALORA_MFA_KEY_HEX` readable by other local users | Apply explicit NTFS ACLs (`icacls /inheritance:r`) granting access only to `SYSTEM`, `Administrators`, and service account; encrypt secrets at rest with Windows DPAPI |
| **Unsigned `.exe`/`.msi` & SmartScreen** | Operators trained to click "Run anyway", enabling supply-chain tampering | Sign installer and launcher binaries with an OV/EV Authenticode certificate + RFC 3161 timestamp; publish SHA-256 checksums |
| **Accidental `VALORA_MODE=simulation` or `VALORA_ALLOW_PERSONA=1` in production** | Synthetic accounts or demo mode exposed on production LAN | Hard-fail startup if production build detects persona flag or demo password; enforce explicit mode contract |
| **Bundled Node.js / npm CVEs** | Unpatched runtime vulnerabilities in offline installs | Pin exact Node.js LTS version in manifest, regenerate SBOM/hashes per release, ship fast minor-version installer updates |
| **Local PG on teller PC** | Financial data loss, local tampering, broken multi-user locking | Prohibit local PG for commercial multi-user; require dedicated PG server with TLS and off-host backups |
| **Orphaned Node processes on Windows shutdown** | Locked ports or corrupted JSON sandbox `writer.lock` | Use Windows Service host (WinSW) with clean stop handler + `taskkill /T` fallback; never auto-delete `writer.lock` |

---

## 9. Recommended Implementation Plan (Post-Approval)

1. **Phase A — Standalone Build Readiness (Engineering):**
   - Enable and verify Next.js `output: 'standalone'` without breaking existing `next start`, `qa:browser`, or frozen Classic hashes.
   - Add Windows-safe secret storage helper (NTFS ACL enforcement + optional DPAPI wrapper) and graceful Windows shutdown handling.
2. **Phase B — Single-Machine Evaluation Bundle (Tier 2):**
   - Build a reproducible CI workflow packaging pinned Node.js LTS + Next.js `standalone` + loopback launcher into an offline portable ZIP (and optional per-user Inno Setup `.exe`).
   - Verify fresh extract, launch, persistence in `%LOCALAPPDATA%\VALORA`, upgrade, and clean removal on a clean Windows VM.
3. **Phase C — Production Server Installer (Tier 3, gated on policy & UAT):**
   - Author **WiX v5 MSI** (or **Inno Setup** server installer) with WinSW service registration, pre-upgrade backup hook, migration gate, and rollback verification.
   - Sign with Authenticode certificate and execute full fresh-install, upgrade, rollback, and uninstall QA on Windows Server 2022/2025.

---

## 10. Exact Prerequisites Before Building an Actual Installer

1. **Policy & Release Gates:** Resolve **CP92** (currently policy-blocked), complete **188 manual acceptance** and **218 formal UAT** items, and lift **Production / Commercial HOLD**.
2. **Production DB Contract:** Define and approve non-loopback PostgreSQL TLS configuration (`DATABASE_URL` contract beyond `localPgUrl()` simulation guard) and production secret-management policy (DPAPI / KMS).
3. **Next.js Standalone Verification:** Confirm `output: 'standalone'` passes all `1611` unit/HTTP, `261+7` browser, and `52` PG integration tests.
4. **Build & Signing Infrastructure:** Provision a Windows CI runner (or reproducible build host) with Inno Setup / WiX Toolset v5 and an organization Authenticode code-signing certificate.
5. **Clean Windows VM Matrix:** Prepare disposable Windows 11 and Windows Server 2022/2025 VMs to execute fresh install, upgrade, rollback, persistence, and uninstall verification.
