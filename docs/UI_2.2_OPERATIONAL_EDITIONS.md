# UI 2.2 — Operational Editions
Build 0.99.139-ui.13 · Baseline UI 2.1

Scope: presentation-only. Classic remains the default. Dedicated Purity and Aura renderers for operational tabs (cash, stock, compliance), reconciliation summary (cash and stock), rate board, risk marks, KYC profile groups, and accounting summary. Existing controller state, data scope, guarded navigation, financial calculations, permissions, workflow and mutations remain unchanged. Per-theme layout rules remove inherited green surfaces in KYC and align rate-table actions horizontally. Wide tables remain internally scrollable rather than hiding data.

## Verification
- 27 JSX source snapshots (8 workspace/component scenarios x 3 themes, plus 3 operational control snapshots) in representative shell; not Next.js runtime.
- 108/108 geometry checks (375, 1024, 1366, 1600 px). 32/32 targeted Chromium detail checks; inventory control callback checked by static source harness for two non-default themes.
- 8/8 Classic workspace/component markup identical to UI 2.1 for matching fixtures. Not full-route pixel regression.
- 46/46 selected existing unit tests. Full build, React hydration, live navigation, mutation and all-role application regression remain unverified. No claim of final visual acceptance.
- KYC sample has synthetic profile and zero document counts. Rate snapshot intentionally shows loading stock state because the harness does not execute effects. Compliance/KYC review snapshots use empty lists; risk mark gallery covers all four risk states. Stock navigation preview is an isolated control snapshot, not full stock workspace.

## Reproduce
With TypeScript installed (or VALORA_TYPESCRIPT_PATH set):
`node scripts/ui22-audit/render.cjs "$PWD" /tmp/valora22/previews`
With Python Playwright and Chromium at /usr/bin/chromium:
`python scripts/ui22-audit/geometry.py /tmp/valora22`
`python scripts/ui22-audit/detail.py /tmp/valora22`
`node --test tests/{operational-polish9977,rate-workspace9960,cash-chain9965,stock-chain9964,compliance-view9945,kyc-history9958,theme-preference,admin-compliance-polish9979}.test.mjs`

## Open scope
Dedicated authentication screens, loading/skeleton, remaining detail routes, full runtime visual regression and live theme persistence/route tests. Existing source has shared controller JSX and older CSS layers. This increment does not claim 100% separation of all visual elements.
