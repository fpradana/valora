# Manual visual acceptance checklist — DEV 0.99.81
Status: NOT RUN. Use screenshots from the current Windows production-build QA, then interact with the application on the synthetic database only. Do not accept based on older 0.99.73 screenshots or representative fixture renders.

| Area | Verification | Required evidence | Status |
|---|---|---|---|
| Dashboard by role | Appropriate priority, no repetitive cards, long values readable | Actual Teller, Manager, Owner, Compliance, Admin screenshots | NOT RUN |
| Transaction wizard | All five steps for BNS/BNB, default customer list, direct URLs, required markers and inline errors | Positive/negative/empty states; refresh and Back/Forward | NOT RUN |
| Customer and KYC | Individual/company grouping, masked identity, document empty/upload/validation, profile history | Actual profile screenshots and keyboard flow | NOT RUN |
| Rates and inventory | Branch/denomination/grade context, stock zero vs unavailable, editor action hierarchy | Actual price, adjustment, transfer, chain reconciliation states | NOT RUN |
| Cash and shift | Long IDR amounts, zero vs missing, opening/closing, reconciliation difference and chain status | Actual cash and reconciliation states | NOT RUN |
| Reports/monitoring | Applied filter values, snapshot context, proportional bars, zero series and large numbers | Actual previews, snapshots, charts and drilldown | NOT RUN |
| Administration/compliance/audit | Sensitive action target visible, applied filters, role/scope, inline errors and action hierarchy | Dialogs, audit table and review screenshots | NOT RUN |
| Accessibility | Keyboard order, focus visibility, invalid focus, modal escape/restore, skip navigation, screen-reader name and announcement, zoom 200%, contrast and forced colors | Manual notes and representative screenshots, actual browser | NOT RUN |
| Consistency | Dropdown chevron padding, control spacing, typography, semantic color, no page-level horizontal overflow at supported desktop widths | Actual screenshots at 1366 and 1680; narrow layout review | NOT RUN |

Record each finding with role, route, viewport, expected and actual, screenshot filename, severity, and retest status. Do not mark manual visual acceptance PASS based solely on automated count. Prioritize functional misleading data, blocked keyboard interactions and accidental mutation risks over purely cosmetic issues.
