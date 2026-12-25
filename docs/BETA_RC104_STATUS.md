# VALORA BETA 0.1 — RC Preparation 2 (internal 0.99.104)
Baseline: 0.99.103 HTTPS Gateway. Last full-stack stable baseline 0.99.99 (1,160/1,160).

## Actual changes
- LKU annual list supports scope=all (explicitly separate from a branch parameter); server returns 12 monthly rows per authorized branch, including draft version and per-currency exact BigInt totals. No cross-tenant or location-scope access. No aggregate draft across branches; single-branch API is unchanged.
- UI defaults the annual filter to all authorized units; user presses Tampilkan to fetch. Reset selects current year and all authorized units and fetches. Individual month opens editor for the correct branch. Save updates only corresponding register.
- Previous immediately consecutive month draft closing and version are advisory, never auto-filled; opening_generated remains null. References do not modify source hash or saved draft, and changes to previous draft do not revise later drafts. This is not reconstruction of historic inventory; missing previous month remains missing.
- Client validates all-unit response coverage, branch uniqueness and prior draft shape. Five new unit/domain cases; one Playwright case registered as mandatory by name. No financial engine, schema, dependency, access role or gateway changes.

## Evidence
- 21/21 targeted LKU + release gate cases; all beta test files + release gate: 49/49 (overlapping, do not add counts).
- JSX parse via TypeScript parser; node syntax check for modified modules and browser runner.
- Full test attempt timed out after 349 passing cases, no recorded failures. NOT a complete regression. No production build, full TypeScript check, Playwright, PostgreSQL or actual hosted browser run.
- Target: 873 unit/HTTP + 250 main browser + 7 rich + 44 PG + 16 security = 1,190. Counts are targets, not actual pass results. Formal UAT not run.

## Remaining blockers
- Source basis: extracted SINTA manual steps in Alpha 2 triage register; four LKU rows updated, no reclassification to complete. Full original PDF not audited. 105 detailed review rows remain pending, along with alternative-control acceptance.
- Invoice token patterns and periodic counters, verified historical opening LKU, official regulatory formats (blocked), user acceptance and final UI/UX remain unresolved.
- Hosted HTTPS browser verification, domain/certificate and actual deployment pending. Use only synthetic records.
- Run cumulative Windows standard/security QA now on 0.99.104, not older Alpha builds. No public release authorization. See previous hosting runbook for separate gateway smoke and hosted acceptance.
