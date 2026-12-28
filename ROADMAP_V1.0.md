# VALORA v1.0 — 12 remaining planned iterations
Baseline CP104B verified, 1640/1640 regression, PG 3/3. Target CP114; no automatic release by checkpoint number.
| Checkpoint | Deliverable | Exit evidence |
|---|---|---|
| CP104C | Export authorization, payload integrity, source reconciliation/drift | Adversarial tests and regression |
| CP105A | PG concurrency, replay, atomicity | Actual PG race tests and ledger invariants |
| CP105B | Backup/restore/migration/recovery | Restore rehearsal and reconciled data |
| CP106 | Security and financial integrity | No unresolved critical/high, runtime evidence |
| CP107 | SINTA parity | All 47 trace IDs mapped to evidence or explicit gaps |
| CP108 | UI/UX three themes | Actual browser workflow, responsive/accessibility and rubric |
| CP109 | Windows lifecycle | Install/upgrade/uninstall/persistence evidence |
| CP110 | Hosting/DB/monitoring | Deployed synthetic target and operational evidence |
| CP111 | Manual acceptance | 188 dispositions with actual evidence |
| CP112 | UAT and hosting | 218 UAT and 10 hosting dispositions |
| CP113 | Remediation, policy, docs, RC | Mandatory gaps closed and authorized sign-offs |
| CP114 | Final acceptance and packaging | Exact candidate evidence and explicit GO/NO-GO |
Batch related edits; do not poll CI repeatedly. No new numbered checkpoints for minor improvements. Failed gates stay within owning checkpoint. External dependencies can extend calendar time. Demo deferred until main product acceptance.
