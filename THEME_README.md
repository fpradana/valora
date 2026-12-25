# Current DEV candidate: UI 2.5 (0.99.139-ui.16)

See `docs/UI_2.5_CONSOLIDATED_DEV.md` for current changes, limitations, and Windows test instructions. Historical notes follow.

# VALORA UI 1.5 — Dedicated Presentation Contracts
Build 0.99.139-ui.6 (UI branch). Baseline UI 1.4; synthetic sandbox only.

## Architecture and scope
The user requested separate visual identities, not recoloring. Preserve all workflow controllers, API, authorization, financial calculations, semantic native controls, routing and database. Do not duplicate financial logic by theme. Classic remains the original default. The new `app/components/editions/` directory owns Purity and Aura render contracts. `ui.jsx` is a theme-parameterized controller interface: `theme` can be explicitly provided; otherwise the active per-account browser preference is observed using `useSyncExternalStore`. One MutationObserver is shared by subscriptions. Each alternate edition has 20 registered view functions. An unregistered alternate view throws instead of silently selecting Classic. Classic markup remains in original controller branches to minimize regression.

- Dedicated view paths: Brand, Icon, Btn, Field/Select, CheckField, ValidationSummary, Panel, Notice, Metric, Badge, Empty, KV/Statuses, DialogHead, PageHead, Breadcrumb, NavItem, SortLabel, TableFrame, Pagination, Upload. Native table sorting, pagination, focus, form validation and file input logic remain centralized, not duplicated; table HTML semantics remain the same, but frame, rows, headers, pager and controls have distinct presentation.
- `chart.jsx`: Purity grouped columns versus Aura two individually labeled line/area series. Data, selection, legend toggle and details use the existing chart controller; Classic retains stacked bars.
- `exchange.jsx`: Purity side-by-side cards and Aura editorial horizontal launch cards. Existing BNS/BNB callbacks kept.
- `region.jsx`: 174 layout regions and 12 additional forms, total 186 explicit adapter instances across 27 modules. Different per-edition layout rules for tabs, metrics, toolbar, editors, totals, profiles, stacks and wizard. A native host tag is kept to avoid resetting draft values and ref-dependent controls.
- Purity and Aura have separate CSS files. Distinct desktop directories: Purity full-width horizontal filter grids, Aura left filter station with results on right at >=1250px. At narrow viewports Aura stacks vertically. All roles' dedicated dashboard editions from UI1.4 retained. Sidebar brand, nav item and breadcrumb views separate; overall authenticated shell DOM and its navigation controller remain shared. Collapsed nav retains icon tiles. Classic layout does not receive new CSS classes.
- Theme choice stays per account/browser; cross-device sync unchanged. Login and print are not fully separately redesigned. Raw feature-specific JSX still exists in the application; the 186 regions are not equivalent to 59 separately implemented and verified route trees. No claim that the user's strict all-page/no shared presentation acceptance has been satisfied. Remaining work: standalone shell compositions, each feature's page-level composition, all modal content and forms, remaining raw visual widgets, responsive and runtime visual review.

## Evidence
- 30 source-snapshot dashboard combinations (5 roles, rich/empty, 3 themes), 120/120 geometry checks at 375/1024/1366/1600. Classic dashboard markup 10/10 identical to UI1.4 snapshot baseline. Snapshot harness runs transpiled JSX functions with static hook/React stubs, synthetic data, and representative shell; not a running React application.
- 9 additional source-snapshot combinations: CustomerDirectory, JournalWorklist and a gallery of actual UI primitives, chart and exchange launch, each across three themes. 36/36 Chromium geometry checks at same widths. 12 remote sorting/pagination callback invocations in source snapshots, field invalid metadata and file input markup asserted. Fixed Aura directory grid cascade collision; repeated geometry tests pass. Horizontal table scroll intentionally allowed inside its own container. Registry contract 20 matching distinct renderer pairs, explicit theme override, missing renderer throws.
- 40/40 selected existing unit tests, 107/107 JSX/TSX transpile syntax checks. These are not TypeScript full typecheck, full QA, browser acceptance or visual score. Latest final tiny key-forwarding/collapsed-tile fixes are source/syntax checked; not full React runtime tested. No application build performed because dependencies not available locally; earlier DNS blocker persists. Do not represent synthetic source snapshots as browser end-to-end results.

## Run locally
Extract into new folder. `npm.cmd install`, `npm.cmd run seed:rich` only for a fresh synthetic dataset, `npm.cmd run dev`. Header Tampilan selects theme. Keep older beta separate. Before sharing with users: run full build, runtime QA, theme switching while drafts/modals open, keyboard/focus/scroll and all routes per role. Use no real financial/customer data.

## UI 1.8 — Operational detail
See [docs/UI18_OPERATIONAL_DETAIL.md](docs/UI18_OPERATIONAL_DETAIL.md) for scope, evidence and limitations.

## UI 1.9 — Data & reporting detail
See [docs/UI19_DATA_REPORTING.md](docs/UI19_DATA_REPORTING.md) for implementation and evidence limits.

## UI 2.0 — Shell & appearance refinement
See [docs/UI20_SHELL_AND_APPEARANCE.md](docs/UI20_SHELL_AND_APPEARANCE.md) for scope and verified evidence.

## UI 2.2
Operational editions: see `docs/UI_2.2_OPERATIONAL_EDITIONS.md` for scope, verification and remaining work.

## UI 2.3 entry preference
The login/MFA/target-recovery appearance can be changed before authentication. This browser-wide entry preference is independent from workspace appearance per account; a new user still gets Classic workspace by default. See `docs/UI_2.3_Authentication_Loading.md`.

## UI 2.4 — current instructions (supersedes previous appearance instructions)
The theme picker has moved from the header to Settings (Admin) or Help (all roles). The Classic view is frozen to UI 1.0 except the appearance setting. Only `public/valora-bundle-{classic,purity,aura}.css` are runtime appearance stylesheets. Previous CSS files are historical inputs. See `docs/UI_2.4_THEME_ISOLATION.md` for verification, limitations and safe local testing.
