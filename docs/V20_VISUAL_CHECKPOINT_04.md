# VALORA V2.0 — ChatGPT checkpoint 04

Incremental source update from checkpoint 03; build identity 0.99.139-ui.22 retained. No API, database, RBAC or financial calculations changed. Frozen Classic source and bundle hashes still pass. Figma itself unchanged.

## Three implementation batches

- Manager desktop (>1280px), three editions: Classic contiguous KPI band, Purity individual metrics and priorities, Aura priorities/volume in separate editorial surfaces above branch register and chart. Existing scoped amounts, counts, seven active days, and capability-filtered shortcuts. Existing detailed analysis remains accessible via disclosure. Branch review counts are not exposed by the existing aggregate; no synthetic review values inserted. Reuses native chart and table; not exact Figma chart marks. Other desktop role dashboards and global shell remain partial.
- Journal register: scoped filter sizing, visible error/focus states, theme surfaces, horizontal table scrolling and Aura filter rail with compact fallback. Aura active journal card history uses scoped visible rows, existing detail/summary actions, both workflow and payment badges, creation time if available, existing sorting and pagination and table fallback. Archive and review retain standard table. Non-Classic active journal table gains a time column; no change to CSV/XLSX export schema. Full filter set retained, so density differs from prototype.
- Transaction preview drawer: scoped native dialog geometry, 444px Classic/Purity and 432px inset Aura, theme total band, full-width actions, return-to-list button and existing detail navigation. Existing status/line item information, Escape, native focus restoration and API read remain. Frozen Classic component wrapped rather than edited.

## Figma evidence

Nine new design contexts and interaction reads: desktop Manager 15:448, 55:1325, 55:3057; compact journal 92:3950, 92:5268, 92:6435; journal drawer 86:3014, 86:3918, 86:5010. Route map has 29 CONTEXT_READ entries / 2188; 9 UNVERIFIED permission frames. CONTEXT_READ does not establish visual parity. Existing icons/chart/data components retained; no external temporary assets referenced. No rendered asset/geometry validation available.

## QA and acceptance

- 78/78 targeted Node tests, additional 11/11 tests (disjoint test files), including three new tests. Release gate unit target 1085, not a claim of full suite pass.
- 620/620 source syntax checks, CSS parsed; frozen Classic hash tests passed. Evidence in checkpoint-v20-04-evidence/.
- No Next.js build, Playwright run, PostgreSQL QA or screenshot comparison in current environment: npm dependencies absent. Source tests and CSS parsing do not validate runtime layout, accessibility or financial correctness.
- Windows acceptance: install with npm ci, build, test desktop Manager in three themes, all viewport sizes including manually expanded sidebar, check priority actions and long amounts; test journal filter/sort/pagination/export, cards/table switch, review/archive fallback, drawer close/Escape/detail navigation and focus. Run full regression before accepting.
- Remaining: full app shell, other desktop role dashboards, transaction detail full-page, customer lifecycle, operational and reporting/admin pages; full Figma visual QA and functional regression.
