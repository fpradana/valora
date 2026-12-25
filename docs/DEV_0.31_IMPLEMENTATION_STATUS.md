# DEV 0.31 — Global UI State Stabilization

Baseline: exact DEV 0.30 source ZIP; Windows QA 2026-12-05T12-08-41-644Z: backend 190/190, browser 142/143, PG 19/19, build/typecheck and mixed scale PASS. Failure: DEV09 synthetic document catalogue admin UI, Save disabled then detached from DOM. Source showed unconditional modal reset at end of same-page load. This is a credible cause, not a browser reproduction in this environment.

## Actual delta
- Shared FormDialog: refresh of current workspace does not dismiss editor; navigation/session expiry still dismisses. Unique modal token prevents stale actions and remount on same title. Separate save state and form errors; guard double submit via existing synchronous gate plus modal lifecycle. Fields and dismissal controls (including Escape) disabled during save; failure retains editor. Cross-page navigation blocks opening shared forms while loading.
- Shared Dialog accepts optional closeDisabled; other bespoke dialogs retain prior behavior. Wizard close now uses existing operation gate. No changes to domain, storage schema, RBAC, regulatory controls or business logic.
- Existing DEV09 browser scenario deliberately holds GET admin/workspace, opens and fills the document type form while refresh is pending, checks save disabled; releases refresh and verifies modal and all inputs; holds POST, verifies close controls and Escape cannot dismiss, dispatches duplicate submit, releases POST, verifies one request and one persisted row. No increased timeout or weakened assertion. Browser regression prepared, not executed here.
- QA PowerShell reports integration and application exit codes on failure, retains fail-closed behavior. Version and disposable DB names bumped to 0.31.

## Verification
- Local Node backend suite: 193/193 PASS (3 new UI lifecycle unit tests); 8/8 component JSX transpilation PASS. Node syntax checks for edited QA scripts. Actual Next production build, full TypeScript, PostgreSQL and Playwright NOT_RUN here. No dependencies installed. Financial regression retained, not a new financial verification against real PG.
- Target Windows: 193 backend + 143 browser + 19 PG = 355. Existing DEV30 benchmark 10,000 empty drafts + 120 completed synthetic transactions remains unchanged. Formal 145 UAT and 188-step parity unchanged. No production approval; synthetic only.
- Scope limit: shared FormDialog lifecycle fixed; bespoke wizard, physical count and KYC dialogs were inspected for separate state owners but not redesigned/tested here. A mutation succeeding followed by a failed refresh is still a separate recovery case; check persisted data before retrying. Browser must confirm original failure is closed.

## Minimum retest
Extract fresh folder, npm.cmd install, npm.cmd pkg get version, then .\RUN_PG_ALL_QA.cmd. This QA creates disposable DBs itself, so no SETUP_POSTGRES.cmd, seed or dev server is required just for QA. To use application interactively, follow normal README fresh setup. Never upload .env.local or passwords.
