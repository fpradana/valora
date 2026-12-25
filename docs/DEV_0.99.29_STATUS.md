# DEV 0.99.29 — Unsaved Editor Navigation Guard

Cumulative from DEV 0.99.28. Synthetic local environment only. Windows QA deferred at user's direction. Last verified full baseline DEV 0.99.5 (526/526).

## Implementation
- `src/navigation-guard9929.mjs`: mounted-editor registry of boolean dirty/blocking flags, exact primitive comparison, explicit confirmation and beforeunload guard. Confirmation does not clear flags; unmount/reset owns cleanup. No field values or file contents stored by registry.
- `app/components/navigation-guard.jsx`: layout-effect registration and cleanup for each mounted editor.
- Shared form dialog: compare values to initial modal fields; Batal, close and Escape prompt only when changed; preview/save in progress blocks closing; browser history retains previous conservative prompt for any open shared form. Successful save still uses original form session lifecycle.
- Workspace: guard sidebar navigation, logout, tab change, customer profile navigation and history rollback. Native beforeunload uses explicit editor flags, current wizard state and active operation gate. Wizard Kembali prompts on dirty step and resets that step to server-backed values on confirmed discard. Browser dialogs are native, not custom styled.
- CIF import: protect selected file and changed consent/branch; close or switching to stored batch asks before discard; acknowledged commit clears input flags, preserves committed batch.
- Opening stock: protect selected file, preview, consent and edited proof; confirm closing or changing location; clear local editor when leaving tab or after acknowledged commit.
- Stock count: protect reason and actual quantity inputs, and variance review inputs; confirm switching location or replacing count preview; reset when leaving tab. Review close guarded.
- Existing intentional browser cancellation steps explicitly accept confirmation; no blanket auto-accept for new cases.

## Evidence
- Local `npm test`: 475/475, fail/cancelled/skipped/todo 0, 6 new pure guard tests.
- TS parser: 78/78 app JSX/TSX/TS files. `node --check scripts/qa-browser.mjs`: PASS. This is syntax, not typecheck or Next build.
- Two new browser scenarios (dirty shared dialog cancel/Escape/revert; stock count reject tab change, synthetic beforeunload event and confirmed discard). Prepared, NOT RUN. Targets: 475 local + 198 browser + 7 rich + 42 PG = 722. 247 still unrun.

## Limits / decisions
- Native prompt text/presentation and real unload behavior are browser-controlled. Beforeunload is attached during session; may affect back/forward caching. Active operation gate is conservative and includes reads. No local storage or autosave. Refresh restores persisted data only; session expiry still clears workspace for security.
- Coverage is not global across every special editor (transaction import, document upload, other inline custom forms and all direct entity transitions remain to audit). Existing wizard default values may be treated as saved baseline even if the server has no data at that step. Confirmation on route departure is not a persistence mechanism.
- No dependency, database, domain/API, financial-engine or access control changes. No real data, regulatory submission or production authorization. Native Next router transition, unknown mutation outcome recovery, formal UAT, build/typecheck/browser/PG QA and independent security audit remain open.
