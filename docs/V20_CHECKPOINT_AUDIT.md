# V2.0 checkpoint audit — 12 December 2026

## Received baseline
- Package identity: 0.99.139-ui.22 (retained). ZIP contained 2,080 entries, no Git history or current QA_RESULTS directories.
- DELTA_V17_TO_V20.md describes individual import retry, inherited integration identifiers, goAML prerequisites and 1024px Teller dashboard improvements. Source and test files corroborate the existence of these changes; this is not evidence of complete UI acceptance.
- Cached Figma metadata includes 2,188 frames, seven reference PNG files and five CONTEXT_READ entries. The 960 V1.7 application screenshots and newer QA_RESULTS artifacts are not included in this checkpoint; the historical report is included.

## Completed changes
- `scripts/map-v20-routes.mjs`: reference the canonical native workspace registry rather than an older Figma route list; require the corresponding Next page to exist; detect duplicate frame IDs or edition/viewport/state keys; distinguish report detail, snapshot, cash reconciliation, stock count, transaction validation, KYC and import batch candidates.
- `docs/figma-v20/route-map.csv`: regenerated; 417 candidate routes changed across 49 state names. All 2,188 frame IDs preserved. 2,174 FAMILY_CANDIDATE, 5 CONTEXT_READ, 9 UNVERIFIED. No claim of visual acceptance. The nine access-denied frames are contextual permission states; the application currently rejects unavailable routes in its restore handler. Do not invent a new route simply to fill the matrix.
- `tests/figma-v20-map.test.mjs`: two reproducibility and mapping regression tests.
- `scripts/release-gate99.mjs`: exact unit test expectation increased by two from existing 1073 to 1075. No gate relaxed; full suite must confirm this count.
- Updated HANDOFF and delta register; preserved Classic hashes and build identity.

## New verification
| Check | Result |
| --- | --- |
| Mapping, import operations, Classic isolation | 29/29 pass |
| Integration, LKU, underlying, mutation recovery, routes, import reader, preference, report integrity | 53/53 pass |
| Release-gate and beta packaging contract tests | 12/12 pass |
| Source syntax | 614/614 pass |
| Full unit suite | Attempted, incomplete (execution stopped before final counters) |
| npm dependency restore | BLOCKED: npm offline cache missing xtend 4.0.2 |
| Next build, TypeScript, Playwright, PostgreSQL | NOT RUN in this checkpoint |

Logs: `docs/checkpoint-v20-evidence/`. No changes to financial calculations, permissions, migrations, production integrations, CSS or live data. No paid services used.

## Next actions
1. Restore dependencies on the authorized local Windows workspace (`npm ci`), run `npm test`, `npm run build`, then targeted browser QA. Preserve prior uncommitted changes when merging this checkpoint; compare the changed files first.
2. Review unresolved access-denied state, transaction correction and resubmission across roles, and the 417 refined route candidates against actual V2.0 visuals. Resolve report codes and entity IDs with authorized synthetic fixtures rather than hardcoding sample IDs.
3. Separate goAML draft/revision workflow from official filing; keep export and submission blocked until policy and schema are approved. Keep accounting period close and posting retry policies open pending authorization. Continue other safe gaps without waiting on these decisions.
