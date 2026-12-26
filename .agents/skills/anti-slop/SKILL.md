---
name: anti-slop
description: Design and review distinctive, usable product interfaces.
---
# UI engineering
Trigger only for visual or interaction changes.
1. Identify operator, primary job, frequency, device, and existing design constraints. Inspect actual screens and shared tokens before editing.
2. Choose a product-specific composition, hierarchy, type scale, spacing and color roles. Preserve established branding unless redesign is authorized. For multiple themes, differentiate composition and hierarchy, not just colors.
3. Prefer dense legible tables for reconciliation, fast touch targets for POS, and clear status/action separation for operations. Avoid decorative KPI cards, gratuitous gradients, repeated rounded panels, fake data and generic marketing copy unless justified by the brief.
4. Implement loading, empty, error, disabled, success and permission states as applicable. Preserve keyboard navigation, focus, contrast, reduced motion and responsive layout. Never simulate successful transactions.
5. Review at 360, 768 and 1440 CSS pixels where applicable; inspect actual screenshots, overflow, focus and interaction. If browser unavailable, mark visual QA unverified.
Acceptance: score 0–2 each for product identity, hierarchy, usability, accessibility, responsive behavior, and functional states. Cite evidence for each; untested is unverified, not full marks. Reject critical functional or accessibility regressions regardless of score.
