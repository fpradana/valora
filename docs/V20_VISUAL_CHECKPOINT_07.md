# VALORA V2.0 — ChatGPT checkpoint 07

Incremental source changes from CP06. Build identity unchanged. No frozen Classic files, API, schema, RBAC or financial logic changes.

## Batches

- Purity unit scope moved above navigation; Aura account moved to bottom of dock. Original collapse, logout, help, scope, navigation guard and mobile controls retained.
- Header command search in Purity and Aura on wider desktop (>1100 px). Search is local to existing capability-authorized menu labels; click uses existing guarded `go` callback. Ctrl/Cmd+K, Escape, Tab and ArrowDown support. No customer data or network search. Sidebar search remains available on narrower screens when expanded. Browser keyboard, clipping and geometry not verified.
- Native customer lifecycle and add-user dialogs receive wider two-column layouts, edition-specific controls and narrow-screen fallback. Registration preflight now checks existing 80-character name contract and explains that identity/document completion is separate KYC. The current `POST customers` contract persists name/type only; full registration fields and dedicated routes shown in Figma are NOT implemented. No fake fields or identity validation claims. Existing merge preview, admin conditional scope and generated-password controls retained. Prototype-only negative case buttons not implemented.

## References

Direct context, screenshot and interaction reads: registration 180:6930 / 180:10499 / 180:15001; user creation 184:7600 / 184:9669 / 184:12072. Mapping register now 59 CONTEXT_READ of 2188, nine unresolved permission frames. Navigation uses existing icon components; exact asset and rendered geometry acceptance pending.

## QA

72/72 targeted Node tests, four new cases; source syntax 631/631; edition CSS parsed and frozen Classic hash integrity verified. Release unit target 1099 is expected count, not a completed full suite. Evidence in checkpoint-v20-07-evidence. No local npm dependencies; Next.js, browser/Playwright, PostgreSQL, visual comparison and full QA remain pending. Before acceptance test header search from all roles, permission-denied results, keyboard/blur, guarded draft navigation, collapsed/expanded/mobile sidebars, dialog error focus, registration, merge and conditional account scope/password controls. Dedicated customer registration and profile persistence, account workflow full-page parity, settlement, compliance and reporting remain open.
