# VALORA V2.0 CP37 — release evidence hardening (runtime blocked)

Iterations 108–110, feature freeze preserved. Source candidate fingerprint `64fc324792a7cacbc0ace6dda655a563e7d3e1c5092c3e327cd1967d8fd3b0ac` (844 files). No new product features or API, domain, DB, RBAC changes.

## 108 — Candidate-bound automated evidence

Current candidate fingerprint is now mandatory for standard app, PG integration, PG scale, standard and rich browser reports. PG and app runners compare source at completion; app runner also compares its isolated copy. Security runner copies the same allowlisted QA fixtures and checks candidate integrity. Fingerprint ordering uses normalized relative paths rather than platform-specific absolute paths. This is a consistency check, not a signature or independent attestation. Any generated rewrite to tracked source/config must be investigated, not ignored.

## 109 — Manual and hosted approval integrity

Private release review schema 2 requires current source fingerprint. The separate PostgreSQL security report must match the candidate, even when all reported cases pass. Existing review schema 1 and reports without fingerprints are deliberately rejected. Keep old evidence as historical; do not edit fingerprints to make old approval pass. Generate a fresh private review for this candidate and perform actual acceptance (preserve old file separately). The hosted launcher now requires the same stamped production build as local preview, including loopback TLS mode. Use `npm run beta:build`, not bare Next build. Existing gate stage counts and human review criteria unchanged.

## 110 — Validation and operator handoff

- Targeted 31/31, syntax 705/705, frozen Classic manifest 37/37. Five added tests; current unit inventory 1282. Actual isolated candidate copy matched the source fingerprint.
- Single `npm test` attempt produced 1222 passing TAP records through wizard-validation9951 before wrapper timeout; no failed record observed. Remaining workflow-polish9975 and workspace files: 60/60 complete, exit 0. Combined coverage 1282, not a single successful release-gate execution.
- Online dependency attempt reported EAI_AGAIN registry DNS; timed out; Next absent. Build wrapper rejected missing dependencies, before invoking Next. PostgreSQL executable unavailable. No Playwright, PG, full security, visual, manual acceptance or formal UAT verified. CP36 JSON security was historical and not repeated.
- CP37 worklist all NOT_RUN: 188 manual pages (750 instructions), 218 UAT, 10 hosting checks. No release approval. Do not expose publicly.

## Next action: runtime, not feature work

Fresh Windows extraction, Node >=22.9, no inherited `.env` or customer data. Run in PowerShell, stopping on any nonzero exit:

```powershell
npm.cmd ci
npm.cmd run beta:build
npm.cmd run beta:local -- create tester-001
npm.cmd run beta:local -- preview tester-001 3000
```

Loopback synthetic smoke only. After this, run `RUN_PG_ALL_QA.cmd` and `RUN_SECURITY_PG_QA.cmd` with a disposable local PostgreSQL maintenance account. The automated release gate requires 1282 unit, 261 standard browser, 7 rich browser, 48 PG, all scale/backup stages, and full security evidence matching current fingerprint. Acceptance worklist is not a substitute for the private human review. Preserve exact logs; any runtime defect becomes the next stabilization task. No paid services or public deployment were performed.
