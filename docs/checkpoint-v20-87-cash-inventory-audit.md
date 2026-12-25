# CP87 — Cash and inventory governance audit

Audited domain contracts in `src/finance.mjs`, `src/domain.mjs`, `src/cash-chain9965.mjs`, `src/stock-chain9964.mjs`, `src/stock-movement9962.mjs`, and `src/operations18.mjs`.

| Operation | Legacy contract | Invariant assessment | CP87 decision |
|---|---|---|---|
| Cash movement (`POST cash/movements`) | Manager/Admin; mutates `cash.amount`, appends `cash_movements`, emits `CASH_DEPOSIT`/`CASH_WITHDRAW` and `SIMULATION_CLEARING_ONLY` ledger entry (`CASH_PHYSICAL` <-> `INTERNAL_FUNDING_CLEARING`) | Single-actor financial mutation with no pre-mutation maker-checker or independent operational reconciliation gate. Unilateral Super Admin cash movement would weaken dual-control boundaries established in CP67/CP72. | **BLOCKED (documented)** — no governance write added. |
| Stock adjustment (`POST stock/:id/adjust`, `POST stock/adjust/bulk`) | Manager/Admin; mutates `stock.physical` (`ADD`/`REMOVE`, `next >= reserved`), emits `STOCK_ADJUSTED` | Single-actor physical inventory mutation with no independent approval or maker-checker gate. | **BLOCKED (documented)** — no governance write added. |
| Stock transfer dispatch (`POST stock/transfers`) | Manager/Admin; deducts `source.physical` immediately and creates `IN_TRANSIT` transfer | Unilateral source-location stock outflow without pre-dispatch approval. | **BLOCKED (documented)** — no governance write added. |
| Stock transfer receipt (`POST stock-transfers/:id/receive`) | Manager/Admin; receives `IN_TRANSIT` transfer into target location, requires `x.maker !== u.id` (`SELF_APPROVAL` 403), adds `pieces` to `dst.physical`, emits `STOCK_TRANSFER_RECEIVED` | **Native maker-checker invariant (`maker !== receiver`)**, enforced by both `finance.mjs` and `stock-chain9964.mjs` (`CHAIN_MATCH`). Preserves cash, ledger, transactions, and total branch stock (completes an already-dispatched transfer from an independent maker). | **IMPLEMENTED (narrowly scoped governance)** via `GET permissions/admin/stock-transfers`, `POST permissions/admin/stock-transfer-preview`, `PUT permissions/admin/stock-transfer-receive`. |

## Safeguards preserved
- Legacy `POST cash/movements`, `POST stock/:id/adjust`, `POST stock/adjust/bulk`, `POST stock/transfers`, and `POST stock-transfers/:id/receive` retain their Manager/Admin role ceilings; governance sessions remain barred from ordinary routes.
- Governance stock transfer receipt requires canonical active Super Admin, active tenant branch and target location, active master rate, verified single `STOCK_TRANSFER_DISPATCHED` event, strict `maker !== actor` independence, current policy revision, record hash, nonmutating preview, snapshot binding, fresh password + unused MFA, and canonical `STOCK_TRANSFER_RECEIVED` + `SUPER_ADMIN_STOCK_TRANSFER_RECEIVED` audit events.
- Cash, ledger entries, transactions, and source stock remain untouched.
