# CP97 — SINTA traceability overlay (initial slice)
Historical baseline: scripts/fixtures/acceptance97.json, validated by scripts/acceptance97.mjs. Preserve all 188 historical statuses, 750 instructions and 218 formal UAT NOT_RUN records. This overlay is supporting evidence, not formal acceptance or a new parity percentage.

Tested source: 1349dc0938a590e2be27dfc4abddc39ac8679af1. Baseline CI 51961979986: 1590/1590, build PASS; PG 51961980008: all three jobs PASS. CP95B source 1a2be64a658a9cd6fa321073a430793c0beb4366: baseline 51938835727 and PG 51938835692 SUCCESS. Browser evidence is agent-reported; CP96B browser runner was not clean (wording assertion mismatch). No independent visual inspection of local evidence.

| Manual ID | Historical status retained | Supporting evidence | Remaining gap / limit |
|---|---|---|---|
| 14-107 | DIFFERENT_CONTROL | CP96B shared ImportWorkspace actual file upload | SINTA editable mass-input grid/add/delete not established |
| 14-109 | DIFFERENT_CONTROL | CP96B CSV/XLSX preview and commit, reader v9 | Draft-only review, not direct confirmed transaction |
| 14-110 | DIFFERENT_CONTROL | CP96B PARTIAL, duplicate blocking, group retry | Receipt issuance deliberately absent at import; exact SINTA result grid not established |
| 18-141 | PARTIAL | CP95 report QA; ALL filter tests | Exact manual filter/reset acceptance not independently verified |
| 18-142 | PARTIAL | CP95 export QA; CP96 XLSX exact text round-trip | ALL-specific full column and sheet acceptance not established by SUMMARY round-trip |
| 18-143 | PARTIAL | CP95 PDF render and geometry QA | Exact manual layout/print acceptance not established |
| 19-145 | PARTIAL | CP95 report QA and consolidation layout parameters | Exact manual filter/reset acceptance not independently verified |
| 19-146 | PARTIAL | CP95 export QA; CP96 shared XLSX writer | Exact Transaksi Konsolidasi sheet name and columns not established |

All eight records retain formal UAT NOT_RUN. Remaining 180 records not reassessed in this slice. No policy expansion, no frozen Classic edits, no financial changes. CP92 policy-blocked. Commercial/Production HOLD. Next: inspect remaining historical trace groups and prioritize evidence-backed non-policy gaps.
