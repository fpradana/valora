# VALORA — CP100H QA evidence audit context
Branch: work/cp100g-ci-architecture
Latest CP100H audit commit: 439adccd9a1207953ef43789fa94f7783ee81e5c
Status: design/source audit complete; no workflow/app code changed; GitHub Actions run still unverified.

- Existing `qa-preflight9969.mjs` + `preflight-evidence.mjs` already provide atomic synthetic preflight `SUMMARY.json`.
- PostgreSQL runners emit their own disposable-only summaries; `release-gate99.mjs` verifies a strict multi-artifact exact-fingerprint contract.
- Keep fast baseline distinct from preflight/full suite to avoid duplicate compute.
- Next: add workflow-level summary envelope only, after genuine Git push and Actions run can be observed.
- CP92 blocked; formal UAT NOT_RUN; Production/Commercial HOLD.

## CP100F standalone spike (prior engineering proof)
Branch: work/cp100f-standalone-spike (isolated from work/cp95-cp99)

Base `d7ba01e9b791048d22bd5cbc79f0d671f16f6e61`; implementation `d9e9a9c15ebab9e8c42e9ab9cb037dfd5547dbf5`. Engineering-only GO for Windows loopback synthetic standalone evaluation with external data and route-cache junction. Production/Commercial NO-GO/HOLD, CP92 blocked, formal UAT NOT_RUN. Existing baseline branch remains unchanged.

- Next 16.5.1 standalone opt-in via `VALORA_STANDALONE=1`, default config/security headers unchanged. Actual Windows x64 Node v26.14.0 default Turbopack build PASS, 51/51 static pages. `scripts/stage-standalone-cp100f.mjs` copies traced dependencies, internal relative PG link as physical copy, static/public, rejects external links/env files. Clean portable package 2,617 files, 27,862,019 bytes, zero links/env files; no bundled Node/installer.
- Confirmed Next route-cache writes (232 files inside package initially); optional Windows junction redirects to each designated JSON data directory without changing cache/storage semantics. Final three relocated runtimes 2,617 files each, SHA-256 identical before/after; 232/17/10 physical cache files in designated directories. Actual four starts/graceful Ctrl+C stops (cleanup logs, expected exit 130, closed ports, no writer locks), restart data SHA unchanged. Actual CSV/XLSX parsed cell-for-cell, PDF rendered, Purity fonts and 390px mobile, session/403 verified.
- Actual final gates: `npm test` 1611/1611 PASS; syntax 859/859; TypeScript PASS; build PASS; existing full Playwright 261/261, rich 7/7, focused smoke 7/7, zero reported errors. Frozen Classic 37/37 baseline/spike identical. PG production/local runtime integration NOT_RUN for CP100F; PG module trace/resolution checked only. Source/browser fingerprint worktree match; LF-only normalization of two new QA scripts documented and syntax revalidated.
- Proof doc `docs/CP100F_STANDALONE_PROOF.md`. Evidence `D:/AI/Sandbox/cp100f-evidence/relocated/` (runtime-results, package-verification, manifests, browser results, exports/screenshots/logs, source-provenance); portable artifacts `D:/AI/Sandbox/cp100f-portable-clean/`. No production credentials, dependency changes, frozen Classic or static demo edits, migrations, policy or financial logic changes.
- Remaining gates: installer/Windows service host, clean VM/cross-volume/ACL/DPAPI verification, Node LTS/SBOM/signing, crash/upgrade/rollback/uninstall, non-loopback PostgreSQL/TLS contract, actual UAT and CP92. No main merge or production release. Keep spike separate.
