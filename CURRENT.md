# VALORA — CP100H QA evidence + CI summary implementation
Branch: work/cp100g-ci-architecture
Implementation commit: b16cb3b0ee74ea5fe70b6aae4c31f71166991aea
Documentation commit: 1330a72a22631dc15fecb9bb15c98be5f40c9fa2
Status: implemented; exact-SHA GitHub Actions validation and artifact inspection pending.

- Baseline workflow now has an always-run `qa-summary` job, producing `QA_SUMMARY.json` and uploading a 14-day artifact.
- Exact SHA/run identity; build/regression status mapping: PASS/FAIL/NOT_RUN/BLOCKED. `release_accepted=false`.
- Ordinary push compute unchanged; full regression remains opt-in / [batch-gate]. PostgreSQL workflow unchanged.
- Initial Actions query: baseline run 52089420712 queued; PostgreSQL run 52089420757 skipped as expected. Must poll baseline and inspect artifact before validation claim.
- Existing preflight, PostgreSQL, and release evidence contracts remain authoritative and separate.
- CP92 blocked; formal UAT NOT_RUN; Production/Commercial HOLD.

## CP100F standalone spike (prior engineering proof)
Branch: work/cp100f-standalone-spike (isolated from work/cp95-cp99)

Base `d7ba01e9b791048d22bd5cbc79f0d671f16f6e61`; implementation `d9e9a9c15ebab9e8c42e9ab9cb037dfd5547dbf5`. Engineering-only GO for Windows loopback synthetic standalone evaluation with external data and route-cache junction. Production/Commercial NO-GO/HOLD, CP92 blocked, formal UAT NOT_RUN. Existing baseline branch remains unchanged.

- Next 16.5.1 standalone opt-in via `VALORA_STANDALONE=1`, default config/security headers unchanged. Actual Windows x64 Node v26.14.0 default Turbopack build PASS, 51/51 static pages. `scripts/stage-standalone-cp100f.mjs` copies traced dependencies, internal relative PG link as physical copy, static/public, rejects external links/env files. Clean portable package 2,617 files, 27,862,019 bytes, zero links/env files; no bundled Node/installer.
- Confirmed Next route-cache writes (232 files inside package initially); optional Windows junction redirects to each designated JSON data directory without changing cache/storage semantics. Final three relocated runtimes 2,617 files each, SHA-256 identical before/after; 232/17/10 physical cache files in designated directories. Actual four starts/graceful Ctrl+C stops (cleanup logs, expected exit 130, closed ports, no writer locks), restart data SHA unchanged. Actual CSV/XLSX parsed cell-for-cell, PDF rendered, Purity fonts and 390px mobile, session/403 verified.
- Actual final gates: `npm test` 1611/1611 PASS; syntax 859/859; TypeScript PASS; build PASS; existing full Playwright 261/261, rich 7/7, focused smoke 7/7, zero reported errors. Frozen Classic 37/37 baseline/spike identical. PG production/local runtime integration NOT_RUN for CP100F; PG module trace/resolution checked only. Source/browser fingerprint worktree match; LF-only normalization of two new QA scripts documented and syntax revalidated.
- Proof doc `docs/CP100F_STANDALONE_PROOF.md`. Evidence `D:/AI/Sandbox/cp100f-evidence/relocated/` (runtime-results, package-verification, manifests, browser results, exports/screenshots/logs, source-provenance); portable artifacts `D:/AI/Sandbox/cp100f-portable-clean/`. No production credentials, dependency changes, frozen Classic or static demo edits, migrations, policy or financial logic changes.
- Remaining gates: installer/Windows service host, clean VM/cross-volume/ACL/DPAPI verification, Node LTS/SBOM/signing, crash/upgrade/rollback/uninstall, non-loopback PostgreSQL/TLS contract, actual UAT and CP92. No main merge or production release. Keep spike separate.
