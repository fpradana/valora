# DEV 0.7 — Security, Performance & Premium UI

Baseline: original DEV 0.6 ZIP and Windows QA ZIP `2026-12-05T04-49-47-265Z.zip`, 87 backend and 91 browser PASS, 0 console/HTTP errors, 82 screenshots. Reviewed contact sheets from all 82 screenshots; prioritized long audit/journal tables, overly similar role dashboards, long KYC review, native file control and transaction editor. No Figma, Codex, Work, paid services or new dependencies.

| Workstream | Delivered | Evidence / limit |
|---|---|---|
| HTTP security | Bounded streaming JSON request, media type, duplicate/oversized query guard, Fetch Metadata cross-site denial, origin fix retained, framing/referrer/nosniff headers | Local HTTP tests pass; not full production security audit |
| Auth | Shared unknown-user throttle bucket, inactive persona guard, revoke sessions remains, clear pending UI keys on explicit login/logout | Tests pass; MFA, TLS, idle policies and comprehensive rate limiting not delivered |
| Concurrency | JSON exclusive writer lock, unique temp file/fsync/rename, fail closed if busy; PostgreSQL global lock retained with timeouts | Nested lock rejection/rollback and concurrent same-key HTTP verified locally; PG/Windows actual lock behavior pending |
| Idempotency | Existing actor/scope/payload validation retained; concurrent duplicate request regression | Same request yields same id; conflicting payload rejected, one transaction persisted |
| Backup | JSON backup SHA256, basic cash/stock/ledger invariant verification, sessions stripped, restore to new directory only | CLI smoke on seed: 18 transactions, 81 events recovered; no original overwrite; no encryption or authenticated integrity; PG native backup not tested |
| Pagination | Transactions, archives, audit opt-in server API; scope before slice, legacy array preserved; export complete | Local tests; UI generic pagination 12/25/50 still loads legacy array (no DB pagination) |
| PostgreSQL | Four indexes, rank-map decoder, lock/statement timeouts; 30 projections retained | Actual DB migration and 4 integration tests NOT RUN/SKIP. JSONB remains canonical, no RLS or SQL throughput claim |
| Dashboard | Teller operational, Compliance risk queue, Admin org metrics, Owner/Manager branch/volume layout | Role data scope tested; source UI JSX transpile passes; browser/visual actual pending |
| Other UI | Live per-line subtotal, compact journal toolbar, sticky table headers, paginated rows, accessible file dropzone, KYC labels, sticky dialog header/action areas | Syntax/CSS parse passes; interaction and layout need Windows QA |
| Performance | 5,000 synthetic transaction benchmark; order/scope assertions; 60 paged queries | Local results in performance-results.txt; in-memory only, no HTTP/DB SLA |
| QA kit | 99 tests local, 12 additions; 91 prior browser checks + 9 new planned, benchmark included; viewport screenshots | Backend 99/99 PASS, browser/build/typecheck not run for DEV 0.7; full TypeScript transpile is not typecheck |

Remaining: comprehensive RBAC audit and penetration testing, MFA, canonical 98-entity DB/RLS, real document vault, complete SINTA parity audit, official legal policies and reports, HPP/GL/reversal/refund, release sign-off. D-01–D-20 remain OPEN. Data only synthetic. No real financial use.
