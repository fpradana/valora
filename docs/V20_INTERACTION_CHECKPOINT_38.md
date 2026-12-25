# CP38 — journal usability and dynamic permission foundation

Iterations 111–113. Feature freeze reopened solely for direct operator feedback and requested dynamic RBAC.

## 111 — Journal register

Classic active variant (`app/classic-v20/journal-worklist.jsx`), Purity and Aura show CIF, customer name (existing transaction snapshot), human-readable Jual (BNS) / Beli (BNB), currencies, amount per currency, total IDR, allocated payment method, and existing workflow/payment status. One row per transaction, no adding different currencies or duplicating total IDR; exact BigInt groups by ISO code. An empty draft shows dashes; inconsistent lines or payment allocations are identified instead of guessed. Payment method is planned/allocated, not evidence of settlement. Aura cards now look up semantic column labels instead of hardcoded row offsets and retain old schema support.

Journal CIF is a scoped current lookup by tenant, branch and customer ID, including archived CIF; no internal ID substituted and no identity/KYC details exposed. Old rows without a matching CIF display a dash. It is not a historical CIF snapshot; the customer label remains the original transaction snapshot. Domain list supports CIF search. PostgreSQL native query selects only CIF via correlated scope match and preserves read-only filtering/pagination. SQL mock parity tested, actual PG not run. Export retains original six columns and archive suffix for compatibility and adds CIF/valuta/nominal/method/Jual-Beli. Existing export access and financial calculations unchanged. Journal API response gains additive customer_cif; old clients need not consume it.

## 112 — Transaction discoverability

Active menu and page label changed to Transaksi valas; panel title Transaksi baru; journal shortcuts explicitly say Jual Valas (BNS) and Beli Valas (BNB), only for Teller as before. Same URL and canonical route keys. Browser navigation expectations updated, original acceptance check IDs retained. No permissions broadened. No new Figma measurement or browser-rendered screenshot.

## 113 — Dynamic RBAC foundation

New pure module `src/dynamic-permissions-v20.mjs` and architecture in `docs/V20_DYNAMIC_RBAC_BLUEPRINT.md`. 17 feature keys; 5 configurable roles; SuperAdmin design; 3 levels, advanced grants, exact shape and version checks, fail-closed evaluator with 11 starter action identifiers. Tests demonstrate permission grants/revocation in isolated policy, tenant, operator context, independent review and reauthentication. These are not live account features. No persistent policy, new account role, management screen, session or API migration; current RBAC remains authoritative. No database schema changes. Do not expose SuperAdmin yet.

## Verification

- Targeted 54/54; 8 added tests. All 240 test files across four complete shards: 314 + 326 + 337 + 313 = 1290/1290, all exit 0. No skipped tests. This is not single-run release gate.
- Source syntax 709/709; frozen Classic 37 hashes unchanged. Recheck syntax and candidate fingerprint on final source. No dependency installation or Next production build, PostgreSQL runtime, Playwright, full security gate, formal UAT or visual parity run. Previous evidence is historical; release approval remains false.
- Decisions: one row per transaction; methods reflect allocations; current CIF lookup not historical snapshot; role management staged before activation. Source build version unchanged for compatibility with existing gates. Static demo and hosted deployments unchanged.
