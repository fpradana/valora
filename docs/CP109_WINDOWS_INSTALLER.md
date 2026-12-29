# CP109 — Windows installer

Status: installer + CI lifecycle proof implemented 2026-12-29; **not yet
executed** (no CI run / owner-PC run in this change). CP109 closes only
after the workflow below passes on the candidate and the owner steps in §4
are done. Building an installer alone is not acceptance.

## 1. Architecture (evaluation / single-machine tier)

Per `docs/CP100E_WINDOWS_DISTRIBUTION_AUDIT.md`: per-user Inno Setup
installer wrapping the Next.js standalone bundle + pinned Node LTS.
This is **not** the multi-user production shape (Windows Service host +
dedicated PostgreSQL + TLS reverse proxy); that remains separate work.

| Piece | Detail |
|---|---|
| `installer/valora.iss` | Inno Setup 6 script. `PrivilegesRequired=lowest` — no admin/UAC. Fixed `AppId` so reinstall = in-place upgrade. |
| App dir | `%LOCALAPPDATA%\VALORA` (`app\` standalone tree, `runtime\node.exe`, generated `launch-valora.cmd` / `stop-valora.cmd`). Replaced on upgrade, removed on uninstall. |
| Data dir | `%LOCALAPPDATA%\VALORA-data` (+ `secrets\`). **Never** touched by upgrade or uninstall — prompt-free preserve by design; erase manually if ever intended. |
| Build | `VALORA_STANDALONE=1 npm run build` → `scripts/stage-standalone-cp100f.mjs` stages outside the checkout → pinned Node `22.14.0` win-x64 zip, SHA-256 verified against nodejs.org `SHASUMS256.txt`, only `node.exe` bundled. |
| Launch | Start Menu → VALORA. Launcher hard-sets `HOSTNAME=127.0.0.1` (loopback only, not inherited), `PORT=3210` (override `VALORA_PORT`), `VALORA_STORAGE=json`, `VALORA_DATA_DIR=%LOCALAPPDATA%\VALORA-data`; waits for `GET /api/v1/health` = 200, then opens the browser (`VALORA_NO_BROWSER=1` suppresses, for QA). Stop via Start Menu → Stop VALORA (kills only `node.exe` from the install dir). |
| Secrets ACL | POSIX `0o600` is ignored on NTFS, so install runs `icacls …\VALORA-data\secrets /inheritance:r /grant:r "<user>:(OI)(CI)F" "SYSTEM:(OI)(CI)F"`. |
| Backup (eval tier) | Stop VALORA, copy `%LOCALAPPDATA%\VALORA-data` aside; restore by copying back. No in-app backup is claimed for this tier. |

Known limits: JSON single-process storage (`SIMULATION_ONLY` health mode);
fixed default port (change `VALORA_PORT` if 3210 is taken); Next route
cache lives in the app dir and is disposable; unsigned installer (below).

## 2. CI proof — `.github/workflows/valora-windows-installer.yml`

Triggers: `workflow_dispatch`, and pushes to `work/cp101-release-readiness`
touching `installer/**`, the workflow, or `scripts/windows-lifecycle-qa.ps1`.
On `windows-latest`: `npm ci` → standalone build → stage → verified Node
bundle → ISCC compile (preinstalled Inno Setup 6 if present, else
`choco install innosetup`) → `scripts/windows-lifecycle-qa.ps1` → upload
`VALORA-Setup-<version>.exe` artifact.

The lifecycle script asserts, in order: silent install exit 0; server +
bundled Node + launcher present; data/secrets dirs outside app dir; secrets
ACL grants the current user; launch + `/api/v1/health`
(`storage=json-single-process`, `mode=SIMULATION_ONLY`); listening socket
loopback-only (not `0.0.0.0`/`::`); state file created in data dir;
backup/restore smoke via data-dir copy; upgrade reinstall preserves a
persistence marker and relaunches healthy; silent uninstall removes the
app and **preserves** marker + state.

## 3. What CI proves vs. does not prove

Proves (once green): the installer compiles, installs/upgrades/uninstalls
silently per-user, launches loopback-only, persists data across upgrade and
uninstall, and the ACL step runs — on a clean GitHub Windows image.

Does **not** prove:

- **Code signing / SmartScreen**: artifact is unsigned; Windows will warn
  ("Windows protected your PC"). Needs an owner-held Authenticode
  certificate + signing step; no certificate exists in this repo/CI.
- **Clean-VM / real-PC behaviour**: antivirus, Group Policy, non-English
  Windows, usernames with spaces/apostrophes, port conflicts, reboot
  persistence. GitHub images are not a substitute.
- **Production readiness**: multi-user/PostgreSQL/service-host shape,
  migrations against a real database, TLS — out of scope for this tier.
- Formal manual QA / UAT acceptance (CP111/CP112), which automated
  lifecycle checks must not be misrepresented as.

## 4. Exact owner steps

1. Push the branch; open the **VALORA Windows installer (CP109)** workflow
   run; confirm the lifecycle step is green and download the
   `valora-windows-installer` artifact (`VALORA-Setup-<version>.exe`).
2. On a clean Windows 10/11 x64 PC or VM (no Node installed needed):
   run the installer (expect a SmartScreen warning while unsigned —
   *More info → Run anyway* only for this self-built artifact), confirm
   no UAC/admin prompt, launch from Start Menu, log in with synthetic
   credentials, create synthetic data.
3. Re-run the installer (upgrade): confirm data still present.
4. Optionally re-run the full proof locally:
   `powershell -ExecutionPolicy Bypass -File scripts\windows-lifecycle-qa.ps1 -InstallerPath .\VALORA-Setup-<version>.exe`
   (uses your real `%LOCALAPPDATA%\VALORA-data`; existing data preserved,
   only its marker file is cleaned up; it uninstalls at the end).
5. Uninstall via Settings/Start Menu; confirm `%LOCALAPPDATA%\VALORA`
   is gone and `%LOCALAPPDATA%\VALORA-data` remains; delete the data
   folder manually only if you intend to erase it.
6. Record results (Windows version, installer SHA-256, pass/fail per
   step) as CP109 evidence. Decide on code signing before any external
   distribution.
