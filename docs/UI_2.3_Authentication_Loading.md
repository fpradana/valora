# VALORA UI 2.3 — Authentication & Loading Editions
Build 0.99.139-ui.14 · Baseline UI 2.2

## Implementation
- Separate Classic, Purity and Aura entry presentation components; shared existing controlled login, MFA and target recovery controllers and callbacks.
- Classic entry keeps original split hero/form and adds a public appearance selector. Purity uses form-first analytical composition with navy hero; Aura uses floating editorial workspace and custom artwork.
- Public entry preference uses `valora.appearance.entry.v1`, not a tenant/account key. Changing it does not change workspace appearance. Storage denial falls back safely to default on next mount. No identity, password, factor, grant or recovery secret is written to this key. During busy state the selector is disabled. Before authentication boot uses entry preference; when account is known boot uses account preference. Settings remains account-specific.
- Dedicated workspace boot and directory loading renderers. Keep existing list visible during refresh and use decorative, aria-hidden skeleton only when no previous data is available. Preserve existing error and retry flow. Motion respects reduced motion.
- Auth form layout and media queries corrected after render inspection (icon fallback, field label contrast and spacing, removal of redundant form container styling). No auth API, business engine, database, or routing algorithm modified.

## Evidence and reproducibility
30 source JSX snapshots (10 cases × 3 editions), using a static hook/JSX harness with synthetic initial states; NOT live React or Next.js. Chromium at widths 375, 768, 1024, 1366: 120/120 geometry; 84/84 detail assertions, including reduced-motion, selected/disabled state, MFA factor error and preservation of loading context. 34/34 targeted Node tests including MFA UI/API tests, validation, preference isolation, and directory state.

From project root (requires TypeScript and Python Playwright/Chromium available):
```
node scripts/ui23-audit/render.cjs . /path/to/evidence/previews
python scripts/ui23-audit/check.py /path/to/evidence
node --test tests/theme-preference.test.mjs tests/entry-theme.test.mjs tests/form-validation993.test.mjs tests/field-accessibility9974.test.mjs tests/directory-read9924.test.mjs tests/mfa-ui9986.test.mjs
```
`VALORA_TYPESCRIPT_PATH` can point to an installed TypeScript module if it is not available to Node. `check.py` uses `/usr/bin/chromium` on Linux. The screenshots do not include any actual recovery secrets; demo credentials already shown by the simulation UI are unchanged. Full Next.js build, live theme switching, focus restoration, authentication routes, cross-tab behavior and full 59-route visual regression remain unverified. Recovery-code disclosure screen remains the existing safety-focused layout. No claim of final visual acceptance.
