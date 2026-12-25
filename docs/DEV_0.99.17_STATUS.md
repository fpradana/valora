# DEV 0.99.17 — Entity Deep Links & Draft Navigation Guard
Source DEV 0.99.16. Last full Windows verification remains DEV 0.99.5 (526/526). Simulation only.

- Transaction import: `/workspace/imports/batch/:id` on selecting historical batch or successful explicit preview. Refresh uses authorized GET detail plus workspace list; ID must match both. Selection cleared on new file/consent change or explicit preview attempt; no fallback to another batch. Opening main import menu explicitly resets selection. Existing commit and retry stay explicit and version-checked.
- Saved report: `/workspace/reports/snapshot/:id` after saving or opening saved snapshot. Restoration loads snapshot via GET, checks returned ID and available report catalog, initializes preview/filter/report code. Reset/edit filter or change report removes snapshot route; no snapshot write or export on restore. An unsaved report preview is not persisted.
- Wizard: existing beforeunload warning retained; sidebar navigation and logout now ask before leaving a dirty current wizard step. Cancel leaves input in place. Successful save/exit remains explicit. Not a global dirty-form manager: other modals/forms, wizard backward-step edits and browser Back cancellation are not solved by this change.
- Review detail active menu highlights review rather than journal.
- No new API, dependency, database migration or financial engine changes; no expansion of role/actor scope. Deep links contain resource IDs but must remain authorized internal links. Existing catch-all workspace shell retained, not native segmented route migration.

## Evidence
403/403 local unit/HTTP PASS, 6 new tests: route roundtrip/capability, malformed route, mismatched result/catalog, batch actor isolation/read only, snapshot actor isolation/read only, dirty confirmation. Full regression log included. Nine JSX files parsed without syntax diagnostics; browser runner syntax checked. Two new browser scenarios prepared (batch and snapshot refresh without writes); not executed. Planned counts: 403 unit, 175 browser, 7 rich, 42 PG = 627. No full build/typecheck/browser/PG execution in this environment. Windows QA deferred by user. No claim of formal UAT, parity, security signoff or production readiness.

## Next
Dedicated KYC review, AML screening/case detail routes; URL state for other directories; full dirty form management and browser Back/Forward without reload; stale fetch handling; automatic read-only default loading on remaining detail/subsection screens; native Next route segmentation; breadcrumbs/tutorial map. Migration 0017 pending live verification.
