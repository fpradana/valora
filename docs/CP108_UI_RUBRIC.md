# CP108 — Premium UI/UX scoring rubric (Classic / Purity / Aura)

Status: rubric defined 2026-12-29. **CP108 is NOT closed**: no theme meets the
gate yet (see §4). This document defines how 95/100 is earned; it is not
evidence that it has been.

Scope: the actual production application, all three runtime themes
(`public/valora-bundle-{classic,purity,aura}.css` — hand-edited runtime
stylesheets, no generator; older `public/valora-*.css` files are historical
inputs per `THEME_README.md`). No separate demo, no mock data.

## 1. Categories and weights (sum = 100)

| # | Category | Weight | What is judged |
|---|----------|-------:|----------------|
| 1 | Information hierarchy & density | 15 | Primary figures/actions findable in one scan; financial density without clutter; no generic AI-dashboard card-grid filler |
| 2 | Typography & spacing system | 12 | Consistent type scale, tabular numerals for money, spacing rhythm, alignment of amounts/dates/status |
| 3 | Workflow & form usability | 15 | Maker/checker flows, financial forms (labels, grouping, inline validation, error recovery, confirm-before-post), no dead ends |
| 4 | Responsive layout | 12 | 375/768/1024/1366/1600 px: no horizontal scroll, no clipped tables/actions, touch targets ≥ 40 px on small viewports |
| 5 | Accessibility: keyboard & focus | 12 | Full keyboard path, visible `:focus-visible`, logical tab order, focus not lost on dialogs/route change, skip affordances where needed |
| 6 | Accessibility: contrast & colour | 10 | WCAG 2.2 AA: text ≥ 4.5:1 (≥ 3:1 large), non-text UI boundaries/focus ≥ 3:1, status never colour-only |
| 7 | States: loading / empty / error / restricted | 10 | Every list/detail/form has designed loading, empty, error and RBAC-restricted states; no blank panels, no raw error text |
| 8 | Cross-theme consistency | 7 | Same workflow, hierarchy and state coverage in Classic, Purity and Aura; theme changes skin, never capability |
| 9 | Visual craft / identity | 7 | Deliberate financial-operations identity per theme; ornament has compositional purpose; no stock-dashboard aesthetic |

Scoring per category: percentage of its weight, awarded only against
evidence in §3. A category with no current evidence scores at most 50% of
its weight (absence of evidence is a deduction, not a neutral).

## 2. Gate

CP108 closes only when **all** hold, per theme, on the same candidate commit:

- Total **≥ 95/100 for each** of Classic, Purity and Aura (no averaging
  across themes).
- **No category below 80% of its weight** in any theme.
- Evidence pack (§3) complete and reproducible from the candidate.
- Zero open severity-1/2 UI defects (blocked workflow, unreadable financial
  figure, keyboard trap, contrast failure on text or control boundary).

Anything else is reported as the honest current score, not rounded up.

## 3. Evidence requirements

For the exact candidate commit, synthetic data only:

1. **Screenshots**: every primary screen/workflow × 3 themes × 5 viewports
   (375, 768, 1024, 1366, 1600 px) × each role that can see it (at minimum
   maker, checker/approver, admin, read-only/restricted). Separate readable
   images, labelled `theme/viewport/role/screen`; contact sheets do not count.
2. **Keyboard/focus**: recorded tab-through of login, one full maker flow,
   one checker approval, one dialog; focus visible in every frame; no trap.
3. **Contrast**: computed ratios for every text/background and
   control-boundary/background token pair actually used, per theme
   (script output, not eyeballing). Method: WCAG relative luminance.
4. **States**: loading, empty, error and restricted captures for each list,
   detail and form surface, per theme at 375 and 1366 px minimum.
5. **Defect log**: every deduction tied to a screenshot/screen, severity,
   and the shared-component fix (root cause in shared components, not
   per-screen patches).

## 4. Current honest scores (2026-12-29 audit, pre-remediation except §5)

| Theme | Score | Gate |
|-------|------:|------|
| Classic | ~94/100 | FAIL (< 95) |
| Purity | ~93/100 | FAIL (< 95) |
| Aura | ~92/100 | FAIL (< 95) |

Evidence update 2026-12-29 (scripts/cp108-evidence.mjs, synthetic loopback):
theme x viewport (375/768/1024/1366/1600) x role (maker/checker/admin/
restricted) x dashboard/journal/stock/help matrix with labelled screenshots,
computed WCAG contrast, overflow, focus-tab and touch-target measurement.
Overflow 0 and page errors 0 in all themes; Classic contrast-fail cells 0.
Remediation applied: focus-visible outlines, muted/eyebrow/footnote contrast,
minimum 12px for small/muted/badge text, Purity hero sublabels.
Remaining deductions: Purity/Aura residual contrast cells (calendar/hero
labels), sub-12px text still present outside remediated selectors, mobile
touch targets <40px on dense controls, state captures (loading/error/
restricted per surface) and keyboard full-flow recordings still NOT_RUN,
visual identity still partly generic dashboard composition. Scores above are
evidence-informed estimates, not closure.

Principal deductions (all themes unless noted):

- No rubric/evidence pack existed before this document → categories scored
  on audit inspection only; §3 evidence (theme × viewport × role matrix,
  keyboard recordings, state captures) is **NOT_RUN**.
- Contrast edges failed: `--control` borders as low as 2.19:1 on paper
  (`#a4b0bd`, Purity) and `--gold:#b89452` 2.81:1 on paper — below the 3:1
  non-text floor. Fixed at token level in §5; full token-pair audit still owed.
- Responsive, focus-visibility and state coverage are inconsistent across
  themes (Aura weakest), and several surfaces still read as generic
  dashboard composition rather than financial-operations tooling
  (categories 1, 4, 5, 7, 9).
- Cross-theme parity (category 8) is asserted by shared markup, not proven
  by the §3 matrix.

These scores are audit estimates, not measurements. They must be replaced
by §3-evidence-based scoring before any closure claim.

## 5. Contrast remediation applied (token values only)

`--control` is used only for borders (input/secondary-button/step/theme-choice)
and `--gold` only for a decorative accent bar, but both were darkened past
the **text** threshold anyway, so future text use cannot silently fail.
Hue family preserved (uniform RGB scale-down). Ratios vs paper `#fffefa`,
canvas `#f3f2ed`, and darkest light canvas `#eae9e7` (Aura):

| Token (old) | Old vs paper | New | vs paper | vs canvas | vs `#eae9e7` |
|---|---:|---|---:|---:|---:|
| `--control:#758a7a` | 3.67 | `#5b6c5f` | 5.54 | 4.99 | 4.61 |
| `--control:#87978d` | 3.04 | `#5f6a63` | 5.58 | 5.02 | 4.64 |
| `--control:#8b9b90` | 2.89 | `#5e6b62` | 5.54 | 4.99 | 4.61 |
| `--control:#8795a4` (Purity) | 3.03 | `#5f6974` | 5.54 | 4.98 | 4.60 |
| `--control:#8f9194` (Aura) | 3.13 | `#66686a` | 5.54 | 4.99 | 4.61 |
| `--control:#a4b0bd` (Purity) | 2.19 | `#616870` | 5.59 | 5.03 | 4.65 |
| `--gold:#b89452` | 2.81 | `#7d6438` | 5.55 | 4.99 | 4.61 |

All occurrences replaced in the three bundle files (15 definitions);
no other CSS changed. Every new value is ≥ 4.5:1 on all light surfaces
(≥ 3:1 non-text requirement exceeded). This closes the known contrast
deduction only — it does not by itself move any theme to 95.

## 6. Remaining work to reach the gate

1. Produce the §3 evidence pack on a candidate; re-score from evidence.
2. Fix root causes in shared components for the category 1/4/5/7/9
   deductions the evidence confirms; re-capture affected matrix cells.
3. Full token-pair contrast audit per theme (not only `--control`/`--gold`).
4. Independent re-score; close only if §2 holds for all three themes.

Closure iteration 2026-12-29 (final candidate): computed contrast fail cells
0/96 per theme, sub-12px text 0 per theme, overflow 0, page errors 0,
keyboard focus visible 11-12/12 sampled stops per theme/viewport/role,
state captures (empty dashboard, restricted, help/manual, keyboard focus)
via scripts/cp108-states.mjs. Residual deductions: mobile small touch
targets on dense stock-table controls, visual identity/density still partly
generic dashboard composition, owner visual acceptance pending. Gate 95
NOT claimed.

Final batch 2026-12-29: mobile touch targets >=44px attempted all editions;
measured small targets Classic 0, Aura 12, Purity 96 (32px stock detail
buttons resist CSS height overrides in bundle). Contrast/sub-12/overflow 0
all themes; focus 11-12/12. Scores ~94/93/92; 95 gate NOT claimed pending
owner visual acceptance.
