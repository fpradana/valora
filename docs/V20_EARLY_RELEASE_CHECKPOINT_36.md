# VALORA V2.0 — CP36 source release candidate (runtime blocked)

Iterations 105–107, continuing CP35 feature freeze. No new business features, no API/domain/database/RBAC changes. Package/runtime identity stays `0.99.139-ui.22`; CP36 candidate fingerprint is `07da790582f8055f2e8d566635015eb7571ef04294c3d4faf85f212ba5a63ef6` (844 files). This is not a distributable or approved beta.

## 105 — Fresh production preview provenance

Use `npm run beta:build` instead of a bare `npm run build` for the local preview. The wrapper requires fresh source without `.env` overrides or pre-existing `.next`, locked dependencies, and an isolated synthetic build environment with temporary data. Syntax and Next build must exit 0. It compares candidate fingerprints before and after the build and writes `.next/VALORA-PREVIEW-BUILD.json` with the BUILD_ID, version and source fingerprint only after success. `beta:local -- preview` requires that stamp and rejects mismatching source or BUILD_ID. It does not delete a pre-existing build. If Next rewrites source/configuration during build, the stamp is withheld; review the change and start again with a clean candidate. This is a local consistency check, not a signature, artifact-content attestation or proof of independently controlled build execution. Production wrapper and preview were not exercised end-to-end: offline dependency installation failed with ENOTCACHED (xtend), and the wrapper correctly stopped before running Next.

## 106 — Isolated QA input integrity

The former isolated full-stack runner copied Classic hashes and an older Figma route manifest but omitted V2.0 route-map inputs used by the current suite. `candidate-source-v20.mjs` now provides a shared explicit allowlist, including three edition inventories, route-map CSV and both previous manifest files; source copy fingerprints are compared before QA starts. The acceptance worklist uses the same fingerprint (including those fixtures). Private sandboxes, runtime files, historical evidence and credentials are excluded. Actual source copy was created outside the project and the entire unit/HTTP suite ran there successfully. This does not establish full-stack runner completion (dependency copy/build/PG/browser stages remain pending).

## 107 — Regression and security evidence

- Single `npm test` execution on the verified isolated source copy: 1277/1277, fail/cancelled/skipped/todo = 0, exit 0. Actual release-gate unit-count helper passed. Five new tests; one earlier preview assertion updated to require the new stamp. Targeted 21/21, syntax 705/705 (global TypeScript), frozen Classic 37/37.
- JSON HTTP security rehearsal: 12/12, exit 0, cleanup PASS. The rehearsal started before release-tool edits; all 213 existing src and relevant demo/security script files were byte-identical to CP35. It is NOT the required combined browser/PG security gate.
- CP36 worklist generated with all 188 manual steps, 218 UAT scenarios, 10 hosting checks NOT_RUN. No review approval inferred. See `docs/checkpoint-v20-36-evidence/STATUS.json` and actual logs.
- No PostgreSQL executable in this environment. No production build, Playwright, PG, full security gate, visual QA, acceptance or UAT verified. No gate relaxation. Existing hosted beta verification remains mandatory.

## Operator handoff — fresh Windows extraction

Use Node >=22.9, no real database or customer data, no inherited `.env` files. In PowerShell, from the fresh extracted source:

```powershell
npm.cmd ci
npm.cmd run beta:build
npm.cmd run beta:local -- create tester-001
npm.cmd run beta:local -- preview tester-001 3000
```

Stop immediately on any failure and preserve the exact error. A successful build/health check permits local synthetic smoke testing only. Open http://127.0.0.1:3000 on the same machine; role passwords are created privately per sandbox. Do not share the private account file or expose the local server. For a failed build do not remove existing user data; use a fresh extraction. On successful local smoke, execute the existing isolated PostgreSQL/full-stack and security QA using `RUN_PG_ALL_QA.cmd`, `RUN_SECURITY_PG_QA.cmd`, and the CP36 acceptance worklist. Requirements remain 1277 unit, 261 standard browser, 7 rich browser, 48 PostgreSQL, scale/backup/security gates, 188 manual, 218 UAT and 10 hosting checks. See CP35 runbook, `V20_EARLY_RELEASE_CHECKLIST.md` and `BETA_RC139_DISTRIBUTION.md` for operator-controlled hosted beta policy; use the CP36 updated test count and preview build command rather than historical commands/counts. Any defect that prevents safe beta use requires stabilization before distribution. No public release, regulatory reporting, or real money processing.
