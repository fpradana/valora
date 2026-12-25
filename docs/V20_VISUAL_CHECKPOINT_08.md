# VALORA V2.0 — ChatGPT checkpoint 08

Incremental source changes from CP07, same build identity. Three batches, focused on Purity and Aura. Classic was reviewed but its frozen components were not changed.

## Implemented

1. **Settlement review:** payment-leg dialog now presents a separate planned-payment panel. It uses the selected leg's remaining amount and live amount input, with exact BigInt arithmetic; invalid values are not presented as valid estimates. Review, method, direction and reference are contextual metadata only, not added to the existing API payload. The existing form, validation, recovery, authorization, version checks and POST endpoint are retained. No invented cash-before/after values or claim of sufficient funds. Server remains authoritative. No dedicated cash settlement route or new timeout simulation was added.
2. **Reports:** Purity and Aura catalog selection becomes a two-panel workspace on wider screens, retaining the authorized catalog, all real filter fields, preview/save/export, history and internal policy locks. Preview and saved report results use full-width layout instead of a narrow column. Category labels distinguish restricted, inventory, aggregate and detail examples. LKU, goAML and underlying workflows retain their existing layouts/controls. Classic report presentation unchanged.
3. **Master currency:** scoped currency register aggregates existing rates by currency, denomination and grade. Select a currency to filter the existing detailed register; read-only side panel describes selected currency and scoped active counts. All create/status actions stay on existing rate register; there is no fictitious independent currency/grade entity or editable status in the summary. Classic master presentation unchanged.

## Figma evidence

Direct design context, screenshot and interaction reads: settlement 113:5084 / 113:7452 / 113:10123; report catalog 117:5459 / 117:6587 / 117:7653; master data 80:3873 / 64:1863 / 64:4335. Mapping 68 CONTEXT_READ of 2,188; 9 unresolved permission states. CONTEXT_READ is not visual parity or feature verification. Existing shell assets and controls reused. Rendered geometry and icon acceptance pending.

## QA

82/82 targeted Node tests including four added cases; 634/634 source syntax checks; new CSS parsed; frozen Classic hash test passed. Release gate expected unit count 1103, not a completed full suite. Evidence in checkpoint-v20-08-evidence. Next.js build, browser, full QA and PostgreSQL remain unverified due to missing local npm dependencies. On Windows, verify payment dialog at all viewport widths and both payment methods, invalid amounts, server errors, recovery and focus; catalog search, switching report, preview, save/export, stale results and full-width table; master currency selection/filter interactions and create/status actions. Keep operational rules, filing and production locks unchanged. Remaining: Classic equivalent adaptations outside frozen modules, full visual QA, dedicated customer lifecycle, compliance and reporting/detail exceptions, actual feature parity verification.
