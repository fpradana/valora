# VALORA V2.0 — ChatGPT checkpoint 02

Status: partial implementation, not visual acceptance. Base: checkpoint 01, package identity 0.99.139-ui.22 retained. Figma unchanged. No business logic, API, schema, or frozen Classic bundle edits in this batch.

## Three implementation batches

1. Compact dashboard: new V20RoleWorkspace and roleSummaryV20 for Manager, Owner, Compliance, Admin, applied to all three themes at 1000–1280px. Four KPI cards, scope-aware register and priority actions. Data comes from existing scoped dashboard responses; missing values use an em dash. Existing detailed dashboard is accessible via a disclosure. Existing authenticated shell remains. Account switching invokes the existing guarded logout; no synthetic identity selector bypass. Admin uses organization aggregates rather than invented per-branch location counts. Teller and wider layouts retain their prior implementation.
2. Form presentation: existing dialogs gain responsive surface, field and action sizing, theme-specific radius, focus and error styles. Existing form state/validation/callbacks remain. Classic dialog adapter lives outside frozen modules. Registration retains existing two-field synthetic create workflow; full-page identity form in Figma is NOT yet implemented. Do not infer additional production fields or rules from fixture text.
3. Directory: at compact widths Classic uses four separated KPI cards, Purity uses a segmented band, Aura stacks existing filter and register. Filter controls and table density adjusted. Existing sorting, paging, actions, exports and scope maintained. Aura card-list/master-detail redesign and complete lifecycle action bar remain open; do not simulate a CIF mutation without existing permission and valid customer selection.

## Direct Figma reference evidence

File: vepbB3aizGxYUNbcMlsnPe. Actual design contexts, screenshots and interaction contexts inspected in this task (all 1024x768):

| Screen | Classic | Purity | Aura |
|---|---|---|---|
| Manager dashboard | 182:9116 | 182:12276 | 182:15156 |
| Additional role reference | Owner 182:9483 | Admin 182:13377 | Compliance 182:15822 |
| Customer registration | 209:13051 | 210:14071 | 210:20183 |
| Customer directory | 152:8030 | 152:12407 | 152:16565 |

Design constants include role card radii 10/20/24 px, 18px KPI padding, 10px KPI gap, 14px content gap, 20px KPI typography, 42px input and 44px action heights; field radii 6/8/19px and action radii 6/8/22px. Existing assets, navigation, typography dependencies, and business controls reused. No temporary asset URL added. 1280px adaptation is extrapolated from the 1024 reference, not directly compared. Route-map.csv now records 17 CONTEXT_READ (5 prior + 12 new), which means direct reference inspection, NOT rendered visual parity. Nine permission-state mappings remain UNVERIFIED.

## QA and remaining work

- Targeted regression: 93/93 (before directory refinements); subsequent targeted run 32/32 including mapping, theme isolation, directory and accessibility. These runs overlap; do not sum as distinct tests.
- Source syntax: 617/617. CSS parsed with PostCSS. Four new role summary tests added, release gate expected count 1079. Not a full suite run.
- Logs: checkpoint-v20-02-evidence/. No live browser screenshots or new Next.js build/Playwright/PostgreSQL results: npm dependencies unavailable in this environment and registry DNS failed. No assertion of pixel match or UAT readiness.
- Windows: use a separate extracted directory, `npm ci`, `npm run build`, then run existing QA on synthetic data. Inspect four non-Teller dashboards per theme at 1024 and 1280, plus unchanged wide/Teller layouts. Verify KPI values versus API, access links, expand detailed analytics, guarded logout, form validation and keyboard focus, sort and paging, filter reset and export, layout overflow. Compare screenshots to references before acceptance. Preserve local env/database and existing QA artifacts; do not overwrite Codex working directory blindly.
- Next: actual shell/desktop visual migration, transaction wizard, remaining module-specific layouts and full field/interaction parity. Keep financial/RBAC rules unchanged unless approved.
