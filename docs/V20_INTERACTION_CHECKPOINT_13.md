# VALORA V2.0 — ChatGPT checkpoint 13

Incremental from CP12, build identity 0.99.139-ui.22 unchanged. No new Figma contexts, server writes, financial rules, schema or permission-policy changes. The 82 existing CONTEXT_READ references remain; rendered parity is not certified.

## Batch 36 — Complete settings/accounting refresh

Settings data and document-type supplemental reads now finish within the same guarded refresh. Accounting ledger and correction queue are loaded together before publishing the result. A failed supplemental GET leaves the last successful data visible with a retry indicator, rather than declaring the directory current. Ledger summaries show unavailable while blocked and correction review is disabled; the underlying historical table remains visible as last-loaded data. New form actions are blocked for these stale workspaces. No automatic write replay.

## Batch 37 — Compliance and KYC acknowledged-write recovery

The shared shell passes an acknowledged-write refresh callback to KYC and compliance workspaces in both edition branches, and to finance. The active Purity/Aura compliance view no longer swallows ordinary refresh failures locally; the shell handles those failures and records an acknowledged-write notice. Scope/session errors propagate to the existing session recovery. The frozen Classic source and bundle are unchanged; their internal behavior has not been rendered or separately verified.

## Batch 38 — Repeated retry and scope safeguards

The directory recovery state keeps the acknowledged-write flag during repeat GET retry failures in the same workspace. Changing workspace does not inherit the flag. All three existing source refresh adapters propagate session/scope invalidation, including SESSION_SCOPE_CHANGED. Existing detail idempotency and financial policy remain unchanged.

## Verification

- Full unit/HTTP suite: 1131/1131, 0 failed, 0 skipped; six new tests. Expected release-gate unit target updated to 1131.
- Targeted suite: 31/31 (overlaps full suite), syntax 646/646. Evidence in checkpoint-v20-13-evidence. Frozen Classic file comparison against CP12 included.
- No runtime Next.js build, browser Playwright, PostgreSQL or live visual comparison verified. Project dependencies are not installed here. Static/source tests do not establish the behavior of mounted React components. Browser QA must verify partial GET failures, repeated retries, disabled review, and scope changes for all themes. Customer-detail KYC mutation recovery and dedicated settlement exceptions remain open. No regulatory filing or real transactions.
