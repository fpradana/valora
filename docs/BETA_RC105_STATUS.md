# VALORA BETA 0.1 — RC Preparation 3 (internal 0.99.105)
Baseline source: 0.99.104. Last verified cumulative full-stack baseline: 0.99.99 (1,160 tests). Windows QA postponed until beta candidate feature completion at user's direction; no publication authorization.

## Implemented
- Invoice template supports NONE/DAILY/MONTHLY/YEARLY reset and shared/direction counter. Date namespace computed on server using issuance time WIB (UTC+7), not editable business date.
- Legacy NONE/SHARED format unchanged. New mode uses `BNS-DEMO-PERIOD-M202612-SERIES-000001` (example). Historical maximum within scope is used; changing series or re-enabling a period does not start over. Tenant isolation preserved. Global issuance watermark always increases; manual global advance is blocked in period/direction mode.
- Existing issued invoice and template snapshot remain immutable. Existing duplicate check before reservation retained. Preview does not issue or reserve a number. Template version checking remains in place. New optional fields projected by migration 0021; legacy rows retain NULL in typed projection. Shadow verifier validates values and presence.
- Admin template dialog exposes two selectors and current policy; global advance button available only in legacy mode. No new permissions or dependencies. Five new local tests, one browser scenario and one PostgreSQL integration test registered. Feedback migration test now asserts 0020 at its numbered index rather than incorrectly requiring it to remain the last migration; original canonical constraint check retained.

## Evidence
- 67/67 targeted local cases (all beta test files plus backlog80, parity08, migration-plan9999, release99). Includes five new tests and old cases. Initial run 66/67 had one obsolete latest-migration assertion; corrected and rerun.
- JSX parse: zero diagnostics. Modified MJS syntax checked. Not a full regression, TypeScript build, SQL execution or browser run.
- Target 878 unit/HTTP + 251 main browser + 7 rich + 45 PG + 16 dedicated security = 1,197. Not a pass count.
- Review matrix updated for three extracted SINTA manual steps. Full manual PDF and formal UAT not reverified; full feature parity not claimed.

## Remaining beta work (before user QA)
1. Arbitrary invoice token pattern, template name, KUPVA code token, header subtitle/default semantics (07-051/053). Fixed format is intentionally collision-resistant but not full parity.
2. Historical opening LKU reconstruction only if evidence supports it; generated saldo awal stays unavailable otherwise. Official regulator formats/submission remain blocked in synthetic beta.
3. Detailed review of remaining 105 manual rows and alternative controls, UI/UX remediation, onboarding/feedback workflow, hosted browser acceptance checklist. No real customer data.
4. Assemble one cumulative candidate; run standard and dedicated QA together at final checkpoint. Domain/hosting/certificate and actual browser deployment remain unconfigured. Enterprise multi-environment architecture deferred.
