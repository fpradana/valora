# DEV 0.18 — Operational Reconciliation & Branch Monitoring
Baseline: exact DEV 0.17 ZIP, no Windows QA for DEV 0.17; last verified Windows baseline DEV 0.16 (160 backend,128 browser PG,11 PG). User requested two increments before Windows QA.
- Physical stock count preview by scoped location, all positions (max 100), expected fingerprint of physical/reserved balances; exact integer actual/variance; event-backed record and idempotency. No changes to financial balances, no automatic corrections or regulatory sign-off.
- Read-only branch monitoring for Admin and Manager, counts of active desks, open shifts, pending review/physical handover, low stock and cash total. Admin UI panel. Scope checks.
- Global version labels via VERSION; preserved DEV17 full-header sorting. No dependency or SQL schema changes.
- Local backend 166/166 PASS; JSX parse 8/8 PASS. Two new browser tests prepared (132 total incl 7 rich); PG 11 prepared. Actual PG/browser/build/typecheck NOT_RUN. Formal parity unchanged; no 188-step re-execution or production sign-off.
