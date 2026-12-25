# VALORA — Project context register (DEV 0.99.4)

Restored on 6 December 2026 from the user's actual DEV 0.99.3 source ZIP, Windows QA run and existing Library documents. This index restores project continuity; it does not certify the contents of every document or close a formal acceptance case. Original Library documents were located and relevant extracts reviewed; the originals are not duplicated inside this source ZIP. Use the exact document titles below to retrieve the sources. No live SINTA login or regulatory submission was performed for this increment.

## Product, requirements and evidence

| Original document | Role in the project | Status / limits |
| --- | --- | --- |
| VALORA_PRD_v0.2_Post_Audit.docx | Primary product baseline, FR-01–31, DG-01–16, BL-01–08, REG-01–15, acceptance and decisions | Draft; supersedes PRD v0.1 for post-audit changes. FR-01 P0 login, FR-04 P0 customer validation; section 10 scope, access and quality. |
| Audit_SINTA_VALORA_V0.10.docx | 4 Dec demo audit and manual comparison | 33 visible destinations, 9 sidebar groups, 14 report screens; one Admin KUPVA BB demo tenant. Read-only UI evidence, not verification of posting, full roles, exports or regulator delivery. Pages 1–3 reviewed for import contract, navigation/loading and customer/role UX. |
| 1793948927356_d0537f8a4564.pdf | Original SINTA Admin KUPVA BB manual, 211 pages | Reference workflow; 188 mapped guidance steps, not 188 passed tests. |
| VALORA_SINTA_feature_parity.xlsx | Original feature-parity map (31 module groups, 188 steps) | Coverage target; not proof of functional equivalence. |
| VALORA_Business_Logic_v0.1.xlsx | BR-01–29 (19 manual baseline, 10 VALORA proposals) | Design proposals and simulations; not approved production accounting. |
| VALORA_Business_Decision_v0.1.docx | D-01–20; owners, validation evidence and release gates | All OPEN until authorized sign-off. The core decisions separate workflow, review, physical handover, reservation, settlement and ledger; no fictitious posting, no official threshold guesses. |
| VALORA_System_Architecture_V1.0.pdf | Architecture and lifecycle/scope baseline | Logical/technical proposal; no independent approval. |
| VALORA_Architecture_Data_Dictionary_V1.0.xlsx | 98 logical entities, 979 fields, 323 FK relationships | Target data model, not deployed canonical SQL schema. |
| VALORA_Technical_Specification_V1.0.pdf | Technical requirements and release contracts | Proposed, subject to D-01–20 and actual integration QA. |
| VALORA_Technical_Contracts_V1.0.xlsx | API/database/screen/acceptance trace | Proposed contracts; use original rather than duplicate filename with `(1)` unless later revision is confirmed. |
| VALORA_V1.0_Visual_UX_Master_Blueprint.docx | Hybrid Premium visual/UX direction | Conceptual baseline, not proof that all screens are implemented. |
| VALORA_V1.6_Release_Gate_QA.md | Latest recovered design QA baseline: 132 main screens plus 23 variants = 155 targets | Historical design evidence; not current Next.js browser QA. |
| VALORA_Long_Cycle_Development_Plan.md | Cumulative development roadmap, visual QA, release checks, evidence requirements | Keep scope and historical plan; current code/QA evidence takes precedence for implementation status. |

## Active implementation and QA evidence in this source tree

- `docs/DEV_0.99.3_STATUS.md`, `docs/FORM_UX_AUDIT_DEV_0.99.3.md`, `docs/FORM_UX_TEST_MATRIX_DEV_0.99.3.csv`: latest form overhaul and remaining source-level issues.
- `docs/SINTA_FEATURE_PARITY_DEV_0.97.csv` and subsequent status notes: current trace; 114 PARTIAL and 33 POLICY_BLOCKED per historical release evidence. Never promote a row from historical association alone.
- `docs/UAT_EXECUTION_DEV_0.99.csv`, `docs/QA_EXECUTION_DEV_0.99.md`: 218 formal cases (133 P0, 85 P1), still NOT_RUN. Historical automated passes do not substitute for direct UAT.
- `docs/NEXT_GAP_QUEUE_DEV_0.97.md`: outstanding review workflows, report documents/drilldown, technical and business gaps. Re-evaluate against latest source before implementation.
- `docs/VISUAL_INVENTORY_DEV_0.99.2.csv`: prior visual inventory, not a new rendered audit.
- `scripts/release-gate99.mjs`: exact cumulative automated targets and strict evidence gate.
- DEV 0.99.3 user Windows report: 313/313 unit + 152/154 browser + 7/7 rich + 41/41 PG = 513/515; Next build, TypeScript, migration, backup/restore and scale passed. Two new browser tests timed out before reaching Nasabah / Import transaksi. Overall gate FAIL, not 100% pass. See current status for precise scope of DEV 0.99.4.

## Rules for continuing development

1. Preserve original requirement IDs, source references, evidence classifications, historical status and scope. Use PRD post-audit for product intent; SINTA manual and demo audit for parity evidence; architecture and contracts for technical target; actual code and fresh tests for implementation status.
2. Prioritize real workflow usability. Required markers and inline field errors, correct error ownership, explicit loading/empty/denied/error states, focus, compact controls, consistent spacing, accessible keyboard interaction, no gratuitous cards and no false zero balances. Test actual pages and all relevant roles/widths.
3. Each functional change needs positive, negative, boundary/corner and recovery cases as relevant. Mutation tests must verify no unintended financial/state change, authorization, idempotence, concurrency and audit trace. Do not weaken checks or increment versions to claim progress.
4. Preserve D-01–20 gates, immutable events and exact integer calculations, tenant/branch/location/role scopes. Do not add official thresholds, HPP/accounting policy, real identity/document processing or regulator formats without sign-off. Sandbox synthetic only, production prohibited.
5. Automated QA must use isolated disposable databases; full Windows application QA, formal UAT, independent security and field-by-field parity are distinct. Keep release gate locked until actual evidence supports each scope.
6. Recovered documents are not a fresh exhaustive read of all 211 manual pages, 155 design targets or 188 steps. Later increments must reopen exact relevant source sections and record their own evidence.
