# VALORA UI 2.4 — Theme isolation correction
Build 0.99.139-ui.15. Synthetic sandbox only. This is an isolation correction, not final independent-theme visual acceptance.

## Root causes verified against UI 1.0 and 2.3
- UI 2.3 imported all 18 legacy/shared/edition stylesheets globally. Many rules relied only on edition class names. The base stylesheets themselves were byte-identical to UI 1.0, so do not claim the base files were changed.
- `EditionRegion` rendered the same host tag and children for all editions, merely adding class tokens; shared feature-specific JSX remained. `TableFrame` in both alternate registries took the same rendered table children. Shared DOM and cascading inherited rules were not a complete independent design.
- The default topbar gained a theme selector; Classic login gained an entry bar and a modified min-height. Earlier regression checks against nearby versions did not establish parity with UI 1.0.

## Corrections
- Frozen `app/classic/` contains 34 original UI 1.0 modules; the authenticated and public Classic render branch in `app/components/valora.jsx` is restored from the original source except the new appearance control in Settings and Help. The root controller remains common. The original 3 CSS files and component SHA-256 values are retained in `UI24_CLASSIC_BASELINE_HASHES.json`. The Classic view graph includes original feature controllers; do not make behavior changes independently to these copies. Backend/financial source is unchanged except version metadata and existing theme preference module.
- The document imports only 3 independently scoped CSS bundles, not the older global CSS files. Base and alternate CSS were migrated to isolated bundles; inherited legacy styles still exist within the alternate bundles. Edit the edition bundle only for that edition. Legacy CSS files are reference/source history, not runtime imports. Each bundle has namespaced keyframe names. Legacy overlay code has not been redesigned wholesale; further dedicated renderer work is needed.
- Theme control is now in Settings (Admin) or Help (all roles) instead of the topbar. Public login preference can be configured separately there; Classic login returns to its UI 1.0 layout with no entry ribbon. Nondefault public entry screens retain their own picker.
- Persistent workspace owns the document preference. Switching is refused while dirty editors, pending commands, busy routes, financial modals or recovery are active; no auto-discard. The appearance dialog closes on selection. Actual React switching, cleanup and focus restoration require runtime verification.
- Separate Purity and Aura table renderers own header/body/row markup. The table controller still shares data, sort/pagination, callbacks and accessibility semantics. Purity is a continuous analytical ledger; Aura has a register heading and separate cell content containers/rounded records. Other shared page-specific regions remain.

## Verification performed
- 34/34 frozen modules and 3/3 original CSS hashes match UI 1.0. Classic render block text equals UI 1.0 after removing exactly two appearance controls (verified by direct source comparison).
- 25/25 selected Node tests including four new static isolation tests; 147 JSX/TSX syntax parses (not full typecheck). Existing backend source against UI 2.3 not changed beyond version metadata.
- Chromium fixed HTML fixtures, UI 1.0 baseline CSS versus isolated Classic CSS: 24/27 pixel-exact at 375/1024/1366 (all 9 at 1366). Three residual diffs at smaller resolutions are recorded, not waived or called passing. These compare static fixtures, not the complete application runtime.
- Before/after bundle migration: 12/12 alternate desktop fixture screenshots pixel-identical and measured properties equal. This proves stability of sampled styling, not quality or independent feature layouts.
- No full Next.js build/runtime regression: dependencies are unavailable in the local npm cache. No runtime interaction claim for newly split tables. All route behavior, theme switching, role access, dirty-state guards and final visual fidelity must be exercised with a real installed application. Legacy `EditionRegion` adapters, raw feature controls, and alternate feature markup still require separation and visual differentiation; do not label this release as 100% independent.

## Local use
Extract to new folder, `npm.cmd install`, `npm.cmd run dev`. Seed only a fresh synthetic dataset. Appearance: Admin → Pengaturan → Tampilan; other roles → Pusat bantuan → Tampilan. Check same dataset on UI 1.0 vs UI 2.4 Classic and switch to Purity/Aura. Keep beta deployment separate. Run full build and regression before distribution.
