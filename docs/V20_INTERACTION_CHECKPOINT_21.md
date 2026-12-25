# VALORA V2.0 — ChatGPT checkpoint 21

Incremental from CP20. Build identity `0.99.139-ui.22` retained. No backend, schema, RBAC policy, or financial algorithm changed.

## Iteration 60 — Dedicated account creation
- Shared controller routes the existing Add user action (both edition branches) to `/workspace/settings/accounts/create`. Native page and registry, breadcrumb, Admin-only restore and submit guards, active navigation state, existing editor leave guard.
- Explicit scoped branch/loket choices, dynamic role fields, optional synthetic contact references, password generator and confirmation. Password confirmation and hidden scope fields are excluded from request. Credentials kept in component memory only and cleared after acknowledged result. Public account response omits tenant by design: require authenticated Admin request and check returned username, ID, role, scope, active flag and name; reject mismatching tenant when present. No credential fields included in receipt.

## Iteration 61 — Dedicated organization creation
- `/workspace/settings/branches/create` and `/workspace/settings/locations/create`, native route entries, explicit location branch choice; reject duplicate codes in available directory and inactive branch; server remains authoritative. Existing Aura selected branch shortcut opens the dedicated page but requires explicit branch selection again (no branch selection persisted in URL). Existing backend initializes zero cash and stock for new locations; no invented balance.
- Direct restore reads existing settings workspace without mutation; returning to register rereads fresh data.

## Iteration 62 — Acknowledged result and recovery
- One synchronous submit lock, explicit stable command key, read-only route restoration, receipt verification and no repeated create after acknowledged malformed response. On uncertain result freeze original input and allow only explicit identical retry through existing client. No password stored by new page in URL or web storage. Existing pending-command infrastructure remains unchanged.
- Uses native shared registration layout and existing password component. Previously read Figma account creation frames 184:7600/184:9669/184:12072 remapped. No new Figma screenshot reads; organization routes mapped by exact screen label only. This is functional implementation, not rendered visual parity.

## Verification
- Six added unit tests including actual domain creation of account, branch and location, unauthorized write rejection, validation, routes, scope and credential exclusion. Initial test detected publicAccount omits tenant; corrected receipt validation to match contract. 229/229 targeted and related tests passed after correction; 666/666 source syntax passed; frozen Classic source/bundles unchanged. Expected total unit inventory 1184 (not a pass count). Full regression, Next build, Playwright, PostgreSQL and UAT not run. No rendered accessibility or visual parity claim.
