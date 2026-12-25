# VALORA V2.0 — ChatGPT checkpoint 20

Incremental from CP19. Build identity `0.99.139-ui.22` retained. No API, schema, RBAC policy, or financial calculations modified.

## Iteration 57 — Native customer registration route

- Added the explicit App Router entry `/workspace/customers/register`, route parser, serializer, capability and breadcrumb mapping. The existing Add customer button in both shell branches opens this route rather than its former modal; all three themes use native panel/field/button primitives. The account role check matches the existing server create operation. Existing list return state is canonicalized through its whitelist, never through registration values.
- Direct navigation and history restoration do not create a CIF. Refresh opens a fresh form; dirty/saving form guards use the existing workspace editor mechanism. Customer menu remains active. Existing form's underlying CIF API and Classic bundle are unchanged.
- The three previously inspected registration frames (Classic 180:6930, Purity 180:10499, Aura 180:15001) are mapped to the actual dedicated route. No new Figma context was read. This is a functional route implementation, not pixel parity. The original V1.7 route inventory is preserved as historical evidence.

## Iteration 58 — Registration validation

- Only the existing API fields (synthetic name, type and synthetic marker) are sent. Required field and 80-character validation, explicit type options, and an error summary reuse existing UI utilities. The default branch is the actual server simulation default (JKT) for unscoped Admin. No pretend identity fields or automatic KYC writes.
- Role checks at direct restoration, opening and submission reflect the existing Teller/Manager/Admin create policy; the server remains authoritative.

## Iteration 59 — Receipt and safe continuation

- Successful write response is validated against requested values, scope, CIF format and opaque ID before displaying a receipt. Malformed success response blocks another submit in that form and sends the operator to the directory for verification. A valid receipt allows navigation to the existing KYC profile or back to the list, without repeating the write if a subsequent read fails.
- Synchronous submit lock; uncertain outcomes freeze input and retain the exact operation key. Explicit identical retry is possible, never automatic; previously uncertain attempts remain locked after subsequent rejection. Existing command recovery panel is used. No registration values are persisted in URL or storage. Reload discards unsaved inputs, existing command recovery metadata remains per the existing client.

## Verification and limitations

- Eight new tests, 69/69 targeted plus 87/87 disjoint related tests = 156/156. Actual in-memory domain create/role/read integration and client key reuse tested. Syntax 660/660. CSS top-level parse passed. Frozen Classic files and bundles identical to CP19. Full unit/HTTP suite not run for CP20: streaming execution was unavailable. Expected unit release gate count updated from 1170 to 1178; that is an inventory expectation, not a claimed pass count.
- Registration page includes only fields supported by current API; remaining identity details continue in KYC. New route's browser navigation, layout and accessibility need actual runtime validation. Next build, Playwright, PostgreSQL, visual parity, and UAT remain open. No production release authorization.
