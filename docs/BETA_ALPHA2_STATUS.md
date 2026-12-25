# VALORA BETA 0.1 Alpha 2 — internal build 0.99.101
Stable Windows QA baseline: DEV 0.99.99, 1,160/1,160. This is a new local candidate, not accepted for Internet access or real data.

## Implementation
- `GET reports/lku-year?year=YYYY&branch=UNIT`: 12 calendar periods, explicit authorized branch, Compliance without location restriction only. Tenant and branch isolation. Frequency is distinct transaction count per currency, volume FC and subtotal IDR are BigInt decimal strings. Only eligible transactions with recorded physical handover. No cross-currency aggregation. No financial mutations or schema change.
- Draft status is NOT_CREATED or DRAFT_SIMULATION with version, never regulatory submission status. Direct Create/Edit per month; updates annual draft status after successful save. Existing optimistic and source-hash guards unchanged. Annual scope filter and monthly editor retained; all-unit aggregation/reset workflow and exact SINTA definitions not verified.
- Compact editor reduces 8 columns to 5, keeping generated and input values together and using wider numeric inputs. Previous opening balance is still explicitly unknown; no reconstruction or assumption added. Full-width mobile/desktop appearance and focus behavior need real browser acceptance.
- Release label Alpha 2; internal version 0.99.101. No financial posting, migration, dependency, MFA or permission changes outside scoped read route.

## Evidence
- Local Node regression 857/857, one complete run, 0 failed/skipped/cancelled/todo. Four new tests. Targeted regression 16/16 (includes 6 prior LKU and 6 release gate cases). Syntax checked modified modules and JSX parsed with TypeScript parser; not full type checking.
- New required browser case BETA2 annual LKU register opens persisted monthly draft. Target 857 unit + 249 main browser + 7 rich browser + 44 PG + 16 dedicated security = 1,173. Actual new browser case, Alpha 1 feedback PG/browser, production build and all runtime checks NOT_RUN on this candidate.
- 212 actual prior screenshots reviewed at overview/contact-sheet scale; two readable crops inspected. Inventory, eight contact sheets and priority findings provided separately. Not 212 unique pages or a visual signoff. New Alpha 2 screenshots not generated.
- 188 manual steps retained; entries 29-189 to 29-194 updated. Remaining detailed review, exact SINTA field/workflow acceptance, period-based invoice patterns/reset, generated historical opening, all-unit annual filter/reset, and regulatory export acceptance remain open. No 100% parity claim. Formal UAT 0/218.

## Beta next actions
1. Windows QA now on Alpha 2, to validate both Alpha builds (including migration 0020 and feedback) before RC.
2. Close high-impact parity gaps and verify critical workflows with tester guide. Do not claim all SINTA features accepted until evidenced.
3. Prepare tester provisioning, tenant isolation, unique credentials, backup/reset, minimal HTTPS access and hosting. No public access until safeguards verified. Enterprise dev/staging/prod split stays deferred.
