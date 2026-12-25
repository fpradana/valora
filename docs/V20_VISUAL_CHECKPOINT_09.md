# VALORA V2.0 — ChatGPT checkpoint 09

Incremental from CP08, same build identity. Four source batches for KYC, screening, LKU and goAML. No changes to server API, database, RBAC or financial mutation rules.

## Implemented

- KYC: search CIF/submitter across the already scoped profile/document/merge registers, combined with the existing status filter; queue-kind selection and reset. Aura profile queue has selectable cards, 12-item pagination, contextual read-only detail and a table fallback. Existing maker-checker, version checks, profile comparison and mutation dialogs remain. Purity keeps the register layout; document and merge registers still use tables. The name search in the prototype is not exposed where the API does not return a name.
- Screening: Aura cards and selected review context reuse the exact existing review/context callbacks, not a new decision API. Selected summary derives from currently filtered scoped records; stale selection falls back to a currently visible record. Existing risk, PEP, CDD/EDD, candidate filters, watchlist, AML case and policy tabs remain. No automated official clearance. Purity retains tabular layout and existing filters.
- LKU: annual register uses human-readable month labels while retaining canonical period codes. Monthly editor includes a read-only per-currency comparison of generated opening, manual opening, generated purchases/sales, illustrative generated closing and manual closing. Difference uses BigInt, missing references remain unavailable; no automatic corrections, forced saving or new approval policy. Existing save controls, version, source hash and draft guard unchanged. Annual register still shows server-provided aggregates rather than fabricated opening or closing values per month.
- goAML: visible evidence summary for current internal preview or snapshot, row count and actual internal snapshot identifier. Filing and official ID validation remain locked; no new editable fields that would silently discard input. Dedicated persisted draft, reviewer reasons/actions/indicators, correction lifecycle and regulator filing remain gaps pending specification. This is not a full implementation of the Figma draft form.

## Figma references

Direct design contexts, screenshots and interaction reads: 56:2875, 56:5871 (KYC); 56:3073, 56:6034 (screening); 190:9914, 190:11572 (LKU); 189:10583, 189:12933 (goAML). 76 CONTEXT_READ of 2,188 inventory entries; 9 UNVERIFIED access-denied states. No rendered geometry or visual parity certification. Reused existing shell and controls; no new static assets. Classic frozen files not modified; this batch primarily targets Purity/Aura.

## QA and local handoff

85/85 targeted tests including five new cases; 637/637 syntax checks; new CSS parsed; Classic hash checks passed. Release gate expected unit count 1108 (not a measured full suite). Evidence: checkpoint-v20-09-evidence. npm Next.js dependency unavailable locally; build/Playwright/PG/full QA not executed. On Windows verify KYC search + kind/status intersections and filters after scope changes; card selection/paging/table fallback and all review dialogs; LKU missing/negative/large generated values and save/dirty guard; goAML preview, snapshot, switching reports and locked filing; all viewport and theme combinations. No production actions. Next: complete Classic adaptations outside frozen modules, customer/admin details, runtime QA and visual parity, outstanding goAML and other business-rule gaps.
