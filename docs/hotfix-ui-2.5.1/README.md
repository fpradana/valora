# UI 2.5.1 — Build hotfix (0.99.139-ui.17)

Reported Next.js/Turbopack build failure: `app/components/ui.jsx`, Table(), duplicate lexical declaration `pagination`. Renamed only the React state binding to `paginationState` and its use in `localTablePage`. The rendered pagination node and its props are unchanged. No changes to CSS, Classic source files, theme layouts, business rules or data.

Added `npm run qa:syntax`, automatically invoked via `predev` and `prebuild`. It parses JS/MJS/CJS and transpiles JSX/TS/TSX using TypeScript, then validates ECMAScript lexical declarations with Node's VM parser. Scope excludes node_modules, .next, .git, docs, public and declaration files. The VM experimental warning is expected. This is a syntax gate, not a full framework build, dependency resolution, type check, or runtime test.

Before: 598/599 passed, failure `app/components/ui.jsx: Identifier 'pagination' has already been declared`.
After: 600/600 passed (including the added checker). Selected tests: 55/55, including local pagination, theme baseline integrity, routing, accessibility and theme preferences. See syntax.txt and unit.txt. Historical evidence retained from UI 2.5 is not a rerun of this build.

Next.js and application dependencies are not installed in the verification environment. Full Next build and actual DEV smoke test must be run locally. No reseed necessary for existing synthetic data. Use fresh extraction or patch ui.jsx directly, stop/restart dev, and preserve existing .valora data.
