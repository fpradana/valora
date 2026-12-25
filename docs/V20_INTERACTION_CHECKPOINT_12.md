# VALORA V2.0 — ChatGPT checkpoint 12

Incremental from checkpoint 11. Build identity unchanged (0.99.139-ui.22). Three interaction batches, no server/API, financial rule, database schema, permission policy, or frozen Classic source changes. Existing 82 Figma CONTEXT_READ references retained; no new design comparison claimed.

## Batch 33 — Administrative form validation

Purity/Aura create-branch and create-location dialogs check code format (2–12 uppercase letters, digits, hyphen/underscore) and visible duplicate codes. Create-location and add-rate dialogs require explicit active branch selection (selected branch from organization cards may be retained if active). Create-user no longer defaults to the first available branch. Existing dependent Teller location validation and server scope checks are retained. Name and reason fields use 80/160-character preflight where not already specialized. Server uniqueness remains authoritative. Classic frozen form presentation was not modified.

## Batch 34 — Acknowledged administrative writes and failed list refresh

Settings workspace now tracks loading/read error and exposes read-only retry. Both editions paths (including the Classic adapter) distinguish acknowledged writes from subsequent failed GET requests. AdminWorkspace reload callback is used after acknowledged writes, not for retries. Existing displayed administration content is inert while its workspace refresh is pending or failed; new dialogs are blocked. Failed writes still throw; cancellation and session/scope failures propagate. Separate legal-bank sub-read behavior was not comprehensively changed. No automatic retry of mutation. Test the actual flow in browser, including refresh failure after successful POST and recovery via GET.

## Batch 35 — Stale version and busy submit guards

Non-frozen FormDialog blocks submit while busy, saving or checking, including keyboard submission; a STALE_VERSION server error blocks re-submission and preview until the dialog is closed and current data is reloaded. User receives explicit recovery instructions. This does not resolve stale merge previews automatically, nor alter server optimistic concurrency. Frozen Classic dialog is unchanged.

## Verification

- Full available Node unit/HTTP suite: 1125/1125, 0 failed, 0 skipped; six additional tests. First full run failed one existing static assertion expecting the old submit guard; assertion updated to require the stronger guard and full suite rerun successfully. Expected release count adjusted to 1125.
- Targeted suite: 25/25 (overlap with full suite); syntax 644/644 using globally installed TypeScript. No CSS changes. Frozen Classic directory/bundle byte comparison against CP11 in evidence.
- Runtime Next.js build, Playwright, PostgreSQL and visual parity are not verified here. No installed project dependencies. Source syntax does not prove rendered behavior. Keep production locked; no production data or filing.
- Next: browser QA of changes above, dedicated workflow exception states, full registration/KYC contract, further Classic visual alignment without breaking the frozen baseline, and approved rule/filing gaps. Do not claim full product acceptance.
