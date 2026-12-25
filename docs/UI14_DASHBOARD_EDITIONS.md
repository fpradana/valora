# VALORA UI 1.4 — Dashboard Editions (0.99.139-ui.5)

Basis: UI 1.3. User score 4/10. The objective is three visually independent dashboards, not a shared template with palette changes. Classic remains default. The choice is per account on this browser. No API, finance, data, database or authorization modules changed.

## Actual implementation
- `app/components/dashboard-theme-view.jsx`: separate PurityDashboard and AuraDashboard trees, dedicated metrics, exchange cards, status and navigation treatment. Uses the existing authorized Dashboard inputs, same start/go callbacks and shared sortable Table. MutationObserver subscribes to existing theme dataset changes; existing ThemeSettings storage remains unchanged. Classic retains its existing JSX hierarchy, via extracted shared panel slots.
- Purity: independent KPIs, icon tiles, two-column exchange/status workspace, compact shortcut grid; authorized historical volume chart (when days are available), rates and journal below. Non-Teller roles use independent main/secondary columns with existing actions and analytics. Teal/navy/white; soft square geometry.
- Aura: split task-first workspace, stacked exchange actions, three secondary metrics with a prominent focused KPI in a separate right rail, rates and status in the rail, recent activity in the main column. Role-specific primary actions/analytics and secondary panels remain available. Pastel surfaces and charcoal buttons, separate typography and rhythm.
- `public/valora-dashboard-editions.css`: edition-specific layout, panel spacing, responsive breakpoints and treatment of role queues, composition and chart period controls. Other routes retain UI 1.3 theme-specific styling plus shell adjustments; this is not an individual redesign of all 59 route patterns.
- Updated appearance previews from current source snapshots.

## Evidence and limits
- Static initial-state JSX function snapshots: 30 combinations (5 roles, 3 themes, rich/empty synthetic sample). A test-only renderer transpiles actual component source using TypeScript and a lightweight hook/element adapter; it is NOT React DOM or Next.js, does not run effects or simulate app state. Shell markup is a representative scaffold. Source callbacks for both BNS/BNB were invoked with a spy for every Teller combination; no mutation or API call was made.
- Chromium geometry: 120/120 initial-state snapshot combinations at 375, 1024, 1366 and 1600 px; no detected page or sampled panel horizontal overflow. Tables may scroll inside their table-wrap. Initial run found 2 Aura overflow cases at 1024; both corrected.
- Classic: 10/10 initial-state dashboard markup comparisons against UI 1.3 are byte-identical using same snapshot harness. This is not a claim of full-app pixel equivalence.
- Selected Node unit tests: 29/29 passed. Next.js dependency installation remains blocked by DNS (EAI_AGAIN); Next build, live theme switching, React lifecycle, full application visual QA and mutation regression remain NOT_RUN. Do not relabel the snapshot evidence as browser E2E evidence or beta acceptance.

Run in a new folder with the normal project commands: `npm.cmd install`, `npm.cmd run seed:rich`, `npm.cmd run dev`. Open appearance in header. Use synthetic data only. Existing data should be backed up; do not run seed if retaining an existing populated dataset.
