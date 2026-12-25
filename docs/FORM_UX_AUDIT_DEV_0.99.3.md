# Form UX source audit — 0.99.3

Scope: source scan of eight app/components JSX files, original screenshot examples, shared CSS and server validation rules for wizard, stock count, dates, imports. Audit is source-level; not an exhaustive live walkthrough of each role/page.

| Module | Finding / implemented | Remaining acceptance gap |
|---|---|---|
| ui.jsx | Field/Select had no field-error contract. Add required, error, helper, unique IDs, semantic linking, CheckField, UploadField, focus helper, bounded summary. CSS no longer treats checkbox/radio as text input. | Direct bespoke controls outside components need field-by-field live review; screen reader, focus on sticky header, contrast and zoom 200% NOT_RUN. |
| valora.jsx | Login, FormDialog and Wizard lack inline multi-field feedback; implemented shared preflight and active-step mapping. Step resume bug fixed. | Domain-specific modal errors, stale errors when editing after rejected API response, representative registration action, server error mapping and unsaved back/navigation need full behavioral audit. Filter/search optionality and cross-field date ranges need individual review. |
| operations.jsx | Import has disabled CTA and global parser errors; field-level preflight. | Report/export/snapshot and admin filters/modal semantic server rules; filter invalid date/ISO, stale preview, commit selection review. |
| product10.jsx | CIF file/consent/branch and synthetic TXT file/type/reference/consent preflight. | Exact server reference syntax/content rules, duplicate batch state, all backend errors, legal bank form semantic fields and preview workflow. |
| product11.jsx | Opening-stock file/consent, location and evidence feedback. | Stale fingerprint and loc change recovery, server per-row error mapping, commit failure. |
| compliance.jsx | KYC/AML CRUD uses shared FormDialog, so required presence and optional fields handled. | Conditional identity/date/reference syntax, negative reviewer/role cases and merge preview conflicts; distinct field versus operation errors. |
| finance.jsx | Shared modal validation covers mutation dialogs. | Cross-field cash/settlement amounts, balance/variance business rules, dates/filter errors, correction workflows, concurrency and retry UX. |
| operations18.jsx | Stock physical count actuals and reason, review reason, monitoring period validation. | Table large counts, focus/scroll across wide table, stale snapshots, history/rate date filters, period preset interaction live. |

## Golden rules release checklist
- Required status visible and programmatic, optionality honest; field label persistent, never placeholder-only. Group related controls, minimal hierarchy and no gratuitous cards or icons.
- Validate after attempted action (not aggressively on initial render); render error immediately below field with text and invalid state, not color alone; first invalid focused; summary secondary and links to field; clear errors as values corrected. Don't falsely attribute auth, network, concurrent/stale, or system failure to a field.
- Conditional requirements evaluated per state; no mutation/step advance on invalid payload. Server remains authoritative, no bypass via browser UI; preserve exact numeric precision, draft ownership and scopes.
- Native semantic controls, compact checkbox/radio and comfortable hit area, keyboard access, no overflow, responsive order, clear disabled/loading states. Test zoom, long labels and strings, accessible name/description and assistive technology.
- Positive, negative, boundary, state transitions, multi-error, recovery, concurrency, network, role/tenant, responsive and accessibility coverage. Test counts alone are not acceptance; don't silently mark skipped work PASS.
