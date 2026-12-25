# Source-traced gap delta — DEV 0.99.9

Manual evidence: SINTA Panduan Admin KUPVA BB, 211 pages; exact printed pages reopened in this increment. Not a complete 188-step re-execution or field-level visual verification.

| Manual pages | Manual expectation | Delta / residual |
|---|---|---|
| 144 | Consolidated center/branch detail: KUPVA, branch, time, receipt, customer, currency, denomination, pieces, rate, FC | New Manager/Admin line layout; tenant implicit, branch explicit, CIF not raw customer name, maker ID and draft creation timestamp labeled. Aggregates retained. Customer name search and additional official columns not implemented. |
| 145 | Date, branch, direction, status, currency, reset | Existing validated filters apply to both layouts; switch/reset invalidates preview. Currency filter selects whole transactions, not just matching lines. |
| 146–147 | Excel/PDF filtered consolidated detail | New line layout uses immutable internal snapshot export; XLSX/PDF rendering in actual app NOT_RUN. Existing report PDF size cap. No official form parity claim. |
| 170 | Uploaded underlying files for required transactions only; metadata and Detail; exclude draft | Checklist-only source cannot prove upload. New preview excludes incomplete/non-required/inactive cases. Actual transaction attachment association and safe storage, identity policy, upload metadata and preview remain open. Existing synthetic KYC attachments cannot substitute for transaction underlying. |
| 171 | Filter by period of documents | Current filter uses transaction business date explicitly labeled; upload-time filtering unavailable. |
| 172–173 | Excel and PDF document list | Compliance export restriction intentionally retained. No permission expansion or invented metadata. |
| 174 | Detail transaction and document tab with readable file preview | Existing transaction checklist is not document vault. Design secure attachment access and audit separately; no real identity files. |
| 112–113 | Approval worklist with search, categories, history and reviewer note | Existing worklist, review directory and event/decision controls; no changes this increment. Verify browser role/state/visible details. |
| 114–115 | Date, source/purpose edits and TKM indicator correction | Existing scoped metadata review controls differ: date mutation after invoice and removal of TKM evidence remain prohibited. Do not bypass business decision gates. |
| 116–119 | Customer summary/history, invoice, profile tab, compliance/document review | Existing customer history, invoice preview and KYC routes require exact browser workflow verification; no additional claim of parity. |

Prior formal register: 18 AVAILABLE_SIM, 23 DIFFERENT_CONTROL, 114 PARTIAL, 33 POLICY_BLOCKED. No promotion. Prior 218 formal UAT scenarios remain NOT_RUN. Next: verify review task context transitions and implement synthetic transaction-specific document metadata only with explicit scoping, safe association, retention, audit and separate policy gate; do not treat KYC attachment as underlying proof. No regulator submission.
