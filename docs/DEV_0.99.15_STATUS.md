# DEV 0.99.15 — Workspace Routing & Default Data

Based on DEV 0.99.14. User requested addressable menu/step URLs, reload/deep links, and default scoped list loading. See ROUTING_DATA_AUDIT_DEV_0.99.15.md for 17-menu audit and route contracts.

- Implemented Next catch-all `/workspace/[[...route]]`, path parser/formatter, capability guard, authenticated GET restoration, persisted draft step clamp, route changes on navigation, reload for browser history, recovery screen. Existing API authority unchanged.
- All menu routes, main section tabs, wizard, customer detail, transaction detail and invoice have paths. Review origin, subentity selections, filters, modal state and unsaved edits are not all URL-persisted. Warn on wizard unload; not full global unsaved-changes prevention.
- Customer picker fetches active records from scoped paginated directory on entry; search/reset, loading, true empty/no-match and retry. Representative list and underlying metadata/directory default read; customer and rate histories default read. Explicit preview/report generation, financial mutations, import and audited file content unchanged.
- Local regression: 391/391 (385 previous plus 6 route/picker unit tests). Two browser scenarios added (172 standard total), 7 rich and 42 PG remain. Target 612. Next build/full TypeScript, actual browser and PostgreSQL NOT_RUN. JSX syntax check 9/9. No new dependency, schema or financial engine change. QA Windows deferred per user request; last full QA 526/526 DEV 0.99.5.
