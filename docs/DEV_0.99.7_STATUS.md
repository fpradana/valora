# DEV 0.99.7 — Table, reporting & interaction refinement

SIMULATION ONLY. Exact source DEV 0.99.6; last fully verified Windows baseline DEV 0.99.5 (526/526). User requests cumulative Windows QA instead of testing every increment. DEV 0.99.6 and 0.99.7 full-stack QA are NOT_RUN. Preserve all existing tests and policy gates; no production authorization.

| Change | Trace / evidence | Limitation |
|---|---|---|
| Shared local Table chronological sorting for ISO dates, DD/MM/YYYY and known WIB displays; empty values last in both directions; stable ties, exact integer comparator retained | PRD quality/UX; source `display-format.mjs`, `table-sort.mjs`; 4 helper tests | Remote SQL sorting unchanged; unsupported date formats retain fallback; no changes to source rows, export order or amounts |
| Report inline preflight for date ranges, item formats, receipt and analytic LKU single calendar year | Existing internal `report15Filter` contract, FR report/filter intent, 4 helper tests compare server format checks; 1 new browser case prepared | Only visible supported filters, no new official rules, no report definition or data contract change; actual React browser not run |
| Report preview clears previous result before new explicit request; invalid inputs cannot initiate preview | Existing snapshot hash and permission guard retained | Failure recovery browser pending |
| Rate history and physical count history date-range feedback, invalid submit and Enter guards; record success still requests valid history filter | Existing optional range validation and historical query contracts | Workflow-specific browser pending |
| CSV and XLSX transaction templates adjacent and explicitly named; shared Table horizontal overflow affordance; local pagination wrapping and focus indication; native Dialog focus restoration fallback when original opener survives | Prior UX review 0.99.5, PRD section 10, source-only changes; 5 static Chromium widths and 1 prepared modal keyboard regression | Fixture is representative CSS, not Next.js/React E2E; native dialog focus test NOT_RUN |

## Evidence

- 339/339 local unit/HTTP PASS (`test-results-dev997.txt`), +8 since DEV 0.99.6, all earlier regressions retained. No failures or skips.
- 8/8 JSX parse PASS (TypeScript parser, not semantic typecheck). Browser runner syntax PASS.
- 5 static Chromium viewport checks (320, 375, 768, 1366, 1680 px), representative CSS/markup; document overflow 0, local table horizontal scroll by keyboard when overflowing, tested template and pagination targets at least 44px. `visual-fixture-dev997.txt`. This is not actual app rendering.
- Target 548 = 339 unit + 161 standard browser (+2) + 7 rich + 41 PG. Full-stack build, actual browser, semantic TypeScript, PostgreSQL, migration, restore, scale: NOT_RUN for 0.99.6/7. No dependency/schema/financial engine/auth changes.
- Existing 218 formal UAT cases NOT_RUN. Historical 188-step parity remains 114 partial and 33 policy-blocked; no promotion. D-01–20 OPEN; independent security review outstanding. No fresh comprehensive manual/PRD audit or current-app screenshot audit. Existing context register and exact original sources remain references.

## Cumulative next work

Continue independent UI and functional work without asking user to run intermediate Windows QA. Do not claim prior increment full-stack verification. Prioritize complete field contracts and recovery across remaining cash, stock, KYC, administration; native-resolution visual review; exact SINTA workflow and report-document gaps; independent sign-off and formal UAT. Run one full cumulative Windows QA on the later checkpoint; preserve version/run-ID matching and strict counts. No production use.
