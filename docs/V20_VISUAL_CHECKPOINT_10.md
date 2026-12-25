# VALORA V2.0 — ChatGPT checkpoint 10

Incremental from CP09; build identity remains 0.99.139-ui.22. Three workstreams, presentation only. No server API, database, RBAC or financial rule changes.

## Changes

- Organization: Aura receives a branch card register and selected branch panel with its matching filtered counters. Selection is resolved only from the visible scoped branch list. Counter counts are explicitly filter-relative. Rename and add-counter actions reuse the existing dialogs, expected-name checks and scoped branch options; add-counter is disabled for inactive selected branches. Table fallback and full counter table remain. Purity retains its financial register with an explicit filtered count and profile shortcut. Aura administration navigation uses a horizontal wrap instead of the desktop side rail to leave room for master-detail.
- KUPVA company profile: Purity/Aura show actual persisted profile values in two-column read-only fields, with explicit missing values rather than edit defaults. The existing edit dialog remains authoritative, including version and synthetic constraints. Tenant code is labeled as such; official KUPVA code is unavailable in this read contract and not fabricated. Tinjau perizinan / Kelola rekening focus and scroll to the existing respective panels. Return to Organization uses existing section routing. Bank and licensing writes remain unchanged, with original validation and optimistic concurrency checks. No policy register with invented records.
- Configuration: separate identifier cards show whether each internal reference exists, with the existing independent field edit and version contract. Branch inheritance remains read-only. Production filing and external validation remain locked. This presentation uses prior configuration context, not a new external integration.

## Figma references

Direct design context, screenshots and interactions: 64:1665, 64:4178 (Organization); 202:10288, 202:11227 (KUPVA profile); 64:2668, 64:5001 (Legal navigation). Six additional CONTEXT_READ records; total 82 of 2,188. Existing 189:9096 config context retained. No new static assets introduced; existing shell and design-library controls reused. No rendered visual acceptance. Classic frozen implementation unchanged. Legal policy sample register, official KUPVA code, full dedicated form/confirmation routes and runtime visual parity remain gaps. Do not equate stored bank references with settlement accounts.

## QA

91/91 targeted Node tests (four new cases); 640/640 syntax; CSS parse passed; frozen Classic hash test passed. Expected full unit release count updated from 1108 to 1112 for four new tests, not a measured full suite. Evidence: checkpoint-v20-10-evidence. Next, React, Playwright and pg dependencies absent in this environment; no build, browser, PG or full regression acceptance. On Windows verify filter intersections, branch card selection and table toggle, add counter prefill and rename, profile read-only data and edit/save/reload, scroll/focus and return navigation, identifier version conflicts, all three themes and relevant viewports. Check that no scope or route transition changes the underlying data. No production actions. Next: remaining Classic adapters, admin account and customer dedicated states, runtime QA and visual polish, open regulatory and financial requirements.
