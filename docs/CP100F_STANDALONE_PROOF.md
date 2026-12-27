# CP100F — Windows standalone deployment proof

**Engineering recommendation: GO for a loopback-only synthetic evaluation with an external JSON data directory and external Next route cache. NO-GO for a production installer or an immutable install directory without cache relocation.**

- Baseline `d7ba01e9b791048d22bd5cbc79f0d671f16f6e61` on `work/cp95-cp99`; implementation `d9e9a9c15ebab9e8c42e9ab9cb037dfd5547dbf5` on `work/cp100f-standalone-spike`.
- Windows x64 (`win32 x64`), installed Node `v26.14.0`, npm `11.21.3`, Next.js `16.5.1`, React/React DOM `19.3.1`. Lockfile unchanged; `npm ci --no-audit --no-fund` succeeded (58 packages). The proof uses the existing Node executable and a system browser; the artifact does not bundle a Node executable or installer.
- All data synthetic, physical disposable worktree and relocated packages outside the original checkout. No production credentials, database connection, deployment, financial or migration change. CP92 remains blocked; Production and Commercial HOLD; formal UAT NOT_RUN.

## Configuration and tracing audit

`next.config.mjs` enables standalone output only when `VALORA_STANDALONE=1`. The normal config has no output override, preserving the existing `next dev`, `next start` and QA launch path. Compared loaded default/opt-in configuration; security headers, `poweredByHeader:false` and React strict mode are identical. Existing package scripts and dependency versions are unchanged.

- `app/api/v1/[...path]/route.ts` runs on the Node runtime and is force-dynamic. JSON `DemoStore` uses `VALORA_DATA_DIR` for `demo-state.json`, atomic temp replacement and `writer.lock`; its relative `.valora` fallback would write in the package if an absolute directory were omitted. The generated `server.js` changes working directory to its own directory, so an absolute external `VALORA_DATA_DIR` is mandatory for this proof.
- `src/runtime-store.mjs` dynamically loads `PgStore` only when PostgreSQL storage is chosen. The traced standalone output includes `pg` 8.23.1, the compiled adapter and Drizzle ORM (0.44.7) bundled in server chunks. `pg`, `next`, `react`, `react-dom` and `sharp` resolve from inside the relocated clean artifact. PostgreSQL connectivity was not exercised; `storageMode`, `localPgUrl`, migrations, setup and backup guards are untouched. Migrations and offline administration scripts require a separate audited release workflow.
- The XLSX reader's browser dynamic import is bundled into client chunks. CSV safety, XLSX literal writer and PDF report generation are existing browser-safe logic; successful actual exports corroborate tracing. Fontsource CSS is compiled into static assets, and Purity loaded local Plus Jakarta Sans Variable and IBM Plex Mono (HTTP 200 font requests).
- Next's runtime trace includes a transitive native `sharp` binary (`@img/sharp-win32-x64/lib/sharp-win32-x64-0.35.6.node`, 443,904 bytes). This is a Windows x64 artifact, so the platform/architecture and Node compatibility require verification per delivery target. The direct app dependency list alone is insufficient to infer platform independence.

## Build and package

Actual `VALORA_STANDALONE=1 npm run build` succeeded with the default Turbopack compiler (51/51 static pages, dynamic routes emitted, TypeScript build check passed). Generated `.next/standalone/server.js`, `.next/static`, `public` and traced dependencies exist. Raw generated standalone had 2,530 regular files and one relative internal PostgreSQL package symlink at `.next/node_modules/pg-587764f78a6c7a9c`. No environment files were present.

The framework does not stage the public/static directories automatically. See [Next.js output documentation](https://nextjs.org/docs/app/api-reference/config/next-config-js/output). `scripts/stage-standalone-cp100f.mjs` copies the generated artifact, materializes the verified internal link, copies `.next/static` and `public`, refuses external trace links/environment files or existing output, and emits a SHA-256 manifest outside the package. No dependencies are installed in the staged directory.

| Artifact | Result |
|---|---:|
| Clean portable artifact | 2,617 files, 27,862,019 bytes, 0 links, 0 `.env*` files |
| `.next/static` | 39 files, 3,696,244 bytes; media includes 16 WOFF2 font files |
| `public` | 30 files, 2,178,563 bytes |
| `node_modules` (traced physical files) | 1,307 files, 15,963,572 bytes |

Portable artifact: `D:/AI/Sandbox/cp100f-portable-clean/` including `server.js`. Its file manifest is `D:/AI/Sandbox/cp100f-evidence/relocated/portable-manifest.json`. It matches all three runtime packages byte-for-byte, excluding their separately created cache junction metadata. The source checkout and its full `node_modules` are siblings, not ancestors of the relocated packages; module resolution was explicitly checked inside the clean package.

## Windows runtime cache issue and bounded remediation

The first standalone run passed the existing browser suites, but package comparison found **232 new files** under `.next/server/route-cache`, with no changed/removed original files. This is a Next filesystem cache, outside the configured app JSON data directory. A read-only install or strict data-directory requirement cannot be satisfied by the unmodified standalone layout.

The spike stages an optional Windows NTFS junction for `.next/server/route-cache` to `<absolute isolated VALORA_DATA_DIR>/next-route-cache`. The clean portable artifact is link-free; the junction is created after staging for each specific installation path. This preserves the default Next cache implementation and app storage semantics. No custom cache handler, disk-cache disabling, permission expansion, or application financial logic change was needed. The `manifest` mode recognizes only the exact expected cache junction and rejects other runtime links. Three independent runtime directories were staged with independent data/cache targets; each was tested against the full applicable browser suite.

| Instance | Runtime files before/after | Binary hashes | Files physically in designated data cache |
|---|---:|---|---:|
| standard | 2,617 / 2,617 | identical | 232 |
| rich | 2,617 / 2,617 | identical | 17 |
| smoke + restart | 2,617 / 2,617 | identical | 10 |

No additions, removals or changed bytes in any linked runtime package, including its expected junction identity. JSON files, writer lock lifecycle and the framework route cache use the isolated data directories; `TEMP`/`TMP` were set under the same data directories for runtime processes. Original baseline checkout is clean and unchanged. QA logs, downloads and screenshots are intentionally stored externally as evidence. This is package/source integrity and known runtime-path verification, not an OS-wide Process Monitor audit. Clean Windows VM, cross-volume junctions and restrictive NTFS service-account ACL testing remain open.

## Actual startup, shutdown and verification

All three relocated Windows servers launched `node server.js` directly, from their separate runtime directories with `HOSTNAME=127.0.0.1`, free loopback ports, absolute synthetic JSON data dirs and no `DATABASE_URL`. HTTP health returned version `0.99.139-ui.22`, `json-single-process`, `SIMULATION_ONLY`, compatibility session binding, TTL 28800. HTTP headers were verified against the existing four security headers with no powered-by header. Anonymous `/me` returned 401; Manager login and refresh preserved session; TGR cross-branch and restricted TKM report requests returned 403. The full browser suite exercises the existing scoped role, session, mutation and navigation contracts.

A Windows console Ctrl+C event was delivered to each dedicated hidden Node console. With `DEBUG=next:start-server`, log evidence shows cleanup beginning and finishing. The installed Next 16.5.1 handler intentionally exits with code **130** after SIGINT cleanup. All four runs (standard, rich, smoke, restart) had successful startup, graceful shutdown, closed listener, readable synthetic state and no leftover `writer.lock`; no forced kill. The smoke restart preserved the exact data SHA-256 and returned healthy. An earlier harness incorrectly treated expected exit 130 as failure; the final rerun uses the actual installed Next signal contract and observed cleanup-complete log.

## Test evidence

Final relocated-cache runs:

| Check | Actual result |
|---|---:|
| `npm test` | 1,611/1,611 PASS, 0 failed/skipped/cancelled |
| `npm run qa:syntax` | 859/859 PASS (857 during initial prebuild before adding the two proof scripts) |
| `npx tsc --noEmit` (`--no-install`) | PASS |
| `npm run build` with `VALORA_STANDALONE=1` | PASS, 51/51 static pages |
| Existing full Playwright `scripts/qa-browser.mjs` | 261/261 PASS, unique, 0 console/HTTP errors |
| Existing rich Playwright `scripts/qa-rich-browser.mjs` | 7/7 PASS, 0 errors |
| Focused mobile standalone smoke | 7/7 PASS, 0 page errors |
| Frozen Classic manifest | 37/37 hashes identical to baseline and manifest |
| Package integrity across final runtime | 3/3 identical before/after |
| Startup/graceful shutdown | 4/4 PASS including restart |
| PostgreSQL runtime integration / production connectivity | NOT_RUN |

The 390x844 Purity mobile report had document width 390; manager name search produced 34 rows, 19 columns, and saved a snapshot with the exact preview hash. Actual CSV (6,927 bytes) and XLSX (56,993 bytes) were parsed and matched the entire immutable snapshot cell-for-cell; XLSX sheet `Transaksi` and CSV BOM verified. Actual PDF (83,100 bytes) carried applied search and 19-column landscape geometry, and was rendered with installed Poppler `pdftoppm`; inspect `ALL-render-1.png`. The first smoke used Classic's system-font dashboard and incorrectly expected downloaded webfonts. It was corrected to exercise active Purity font loading; the final mobile flow passed. Existing Playwright scripts remained unmodified and passed both before and after cache relocation.

Source provenance: final full/rich browser result fingerprints match the tested disposable worktree (`1032` files, `7e8336aa308aa8444e23929c31396da98657bc5fa2f77cd74c31e1e94cdf9cb2`). Git normalizes only CRLF in the two new QA scripts to LF (46 and 1 line-ending occurrences respectively). The committed-file worktree has fingerprint `a8011a28bf59fd430cef6448bc3e1ae7a6e61296e17f1c20f92791b33706decc`; runtime config and artifact are unchanged. Verified the three implementation files byte-identical to the commit after normalization and reran syntax. Browser evidence is engineering proof, not a release-gate provenance claim for a different byte fingerprint. See `source-provenance.json`.

## Reproduce in a disposable Windows checkout

Use the spike branch, physical lockfile dependencies and a fresh data/runtime path outside the checkout. Do not build from a checkout containing real environment files.

```powershell
npm.cmd ci
$env:VALORA_STANDALONE = '1'
$env:NEXT_TELEMETRY_DISABLED = '1'
$env:VALORA_STORAGE = 'json'
$env:VALORA_MODE = 'simulation'
$env:DATABASE_URL = ''
$env:VALORA_DATA_DIR = 'D:\AI\Sandbox\cp100f-new-data'
# Use the existing synthetic QA password only, never real credentials.
node scripts/seed-demo.mjs --rich
npm.cmd run build
node scripts/stage-standalone-cp100f.mjs stage D:/AI/Sandbox/cp100f-new-runtime D:/AI/Sandbox/cp100f-new-before.json $env:VALORA_DATA_DIR
$env:HOSTNAME = '127.0.0.1'
$env:PORT = '3200'
$env:VALORA_SESSION_BINDING_MODE = 'compatibility'
Push-Location D:/AI/Sandbox/cp100f-new-runtime
node server.js
# Ctrl+C to stop; expected exit 130 after Next cleanup.
Pop-Location
```

For an actual packaged evaluation, create the data/cache junction at the local installation path before starting; keep `VALORA_DATA_DIR` absolute, loopback-only and synthetic. Start from a fresh package/data directory for each existing browser suite, with the appropriate standard/rich seed and QA environment (`VALORA_QA_URL`, `VALORA_QA_OUT`, synthetic login password). Run `node scripts/qa-browser.mjs`, `node scripts/qa-rich-browser.mjs` and `node scripts/qa-standalone-smoke-cp100f.mjs` from the source QA checkout, not the packaged runtime. The focused smoke uses installed Chromium and Poppler as QA tools only. The Windows console-control QA harness and exact logs are retained in evidence; it is not a service/installer. `node scripts/stage-standalone-cp100f.mjs manifest <runtime> <fresh-after-manifest> <data-dir>` verifies package hashes and expected junction after shutdown. For normal development/QA unset `VALORA_STANDALONE` before building.

## Evidence paths and remaining gates

- `D:/AI/Sandbox/cp100f-evidence/relocated/runtime-results.json`, `package-verification.json`, `portable-manifest.json`, `*-before.json`, `*-after.json`, `source-provenance.json`, `windows-proof.log`, `*-server.log`, `unit-final.log`, `syntax-normalized.log`, `tsc-final.log`.
- `D:/AI/Sandbox/cp100f-evidence/relocated/standard/browser-results.json`, `rich/rich-browser-results.json`, `smoke/standalone-smoke.json`, `smoke/mobile-dashboard.png`, `smoke/mobile-report.png`, `smoke/ALL.csv`, `smoke/ALL.xlsx`, `smoke/ALL.pdf`, `smoke/ALL-render-1.png`.
- `D:/AI/Sandbox/cp100f-build.log`, `cp100f-npm-ci.log`, original `cp100f-evidence/package-diff.json` (232 route-cache additions), initial and retry smoke evidence, `classic-baseline.json`, `classic-spike.json`.

The package is feasible as a self-contained **application** artifact on the tested Windows x64 Node runtime. A separately provisioned Node runtime, operating-system browser and external data/cache paths are required. Installer/service packaging, crash/in-flight shutdown and recovery, NTFS ACL/DPAPI, code signing, pinned LTS and SBOM, Windows clean-VM and cross-volume validation, non-loopback PostgreSQL/TLS policy, backup/upgrade/rollback/uninstall acceptance, CP92 and formal UAT remain open. No installer is created and no main/baseline branch is changed.
