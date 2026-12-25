# UI 3.0 — Editor & Form Detail (0.99.139-ui.22)

Cumulative source from UI 2.9. Scope: separate transaction entry layouts for denominations and split payment; distinct FormDialog content layout, validation placement, actions, and transaction-detail amount treatment. Purity uses a numbered analytical row with a separate denomination subtotal footer, Aura an editorial row header and inset amount surface. Form fields and controls remain provided by controllers; authentication, finance engine, permissions, payload and guards unchanged. Classic modules and bundle unchanged (verified by baseline hash tests).

## Evidence and limits
- `UI30_QA/render.cjs`: static JSX source snapshots of EditorRow and actual FormDialog using synthetic fields, plus DetailTotal component. Tests remove callbacks via controller-supplied stubs. This is not live React or a full wizard route.
- `UI30_QA/check.py`: Chromium checks 8 snapshots × 4 viewport widths (375, 768, 1024, 1366); 32/32 pass. Measures field height/width, label gap, error reference existence, and layout clipping. 16 screenshots show desktop and mobile.
- `UI30_QA/unit.log`: 33 selected Node tests pass, including baseline hash, accessibility, theme and transaction navigation contracts. `syntax.log`: 604/604 source files parse.
- Not verified: actual Next.js build/runtime, browser submission, dynamic validation/focus, every feature-specific editor or all routes. Prior QA screenshots in older docs are historical. Keep DEV synthetic-only.
- package-lock.json was not present in input UI 2.9 archive; no dependency changes made. Use normal installation procedure for DEV.

## DEV
Extract to new directory, npm.cmd install, reuse backed-up synthetic .valora or seed:rich only on new dataset; npm.cmd run dev. In a second terminal run npm.cmd run qa:theme:dev after server is reachable. Check BNB/BNS denomination and split-payment steps manually with long labels and errors, generic form dialogs, and transaction details in each theme. Do not treat this snapshot QA as release acceptance.
