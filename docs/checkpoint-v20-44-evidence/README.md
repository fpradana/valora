# CP44 — iterations 136–139
- 136: Enable Admin Editor submit in opt-in rehearsal, using the existing draft ownership, revision, stock, document and invoice validation path. No impersonation.
- 137: Require original open shift for Admin draft edits, submit and archive. Reject a replacement shift even if the operator is unchanged. Draft archive uses the same ownership and Editor policy as submit.
- 138: HTTP acceptance of BNS stock reservation and idempotent replay, BNB documents and independent Manager review, archive, revocation and legacy denial. No settlement or handover grant.
- 139: Targeted regression: 73 tests passed, zero failed/skipped. Node 22.16.0. Four source/test syntax checks passed.
Mode remains disabled by default. Super Admin login and permission management UI/API remain unavailable. Tests use JSON synthetic database and in-process HTTP dispatch; no actual PostgreSQL, browser, production build, full regression or UAT. No theme or static demo changes. Full financial completion is not granted.
