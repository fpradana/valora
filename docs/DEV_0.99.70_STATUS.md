# DEV 0.99.70 — Security Hardening & Financial Concurrency Audit

Baseline: exact DEV 0.99.69 archive. Synthetic-only, pre-UAT checkpoint.

## Implemented
- New versioned `v2:` command fingerprints use canonical JSON object keys, preserving array order, types, method and path. Existing unprefixed SHA-256/scrypt hashes retain exact serialized payload matching; no migration or guessing. Credential paths retain scrypt and never persist raw passwords in command results. New v2 records are not replay-compatible with older source versions; do not downgrade a mutated sandbox.
- Client operation identity uses the same canonical JSON semantics and retains the original serialized payload in memory for explicit retries (including compatibility with old server fingerprints). Tab journal still stores opaque key and financial flag only. No automatic financial retry; changed financial payload remains blocked while outcome is unknown.
- Existing actor/tenant/branch/location/role scope checks and reconciliation fences retained. No expansion of authorization.
- Real JSON store concurrency evidence: competing BNB cash settlements and handover through two adapters, idempotent replay, balanced ledger and stock; independent Node child process holding the writer lock, rejected competing write, stale expected amount after commit. Injected exception after event/ledger/command staged leaves persisted bytes unchanged; explicit retry succeeds once. These are local file-backed tests, not simultaneous PostgreSQL transactions or a crash-durability proof.

## Actual verification
- 696/696 local tests PASS, 10 new, 0 failed/skipped/cancelled/todo; 18/18 targeted (new + existing client suite). Independent preflight PASS (standard seed 18 transactions; rich 102 transactions, 15 days, three branches, 44 shifts, 97 ledger entries, debit = credit IDR 462798500). 5000-transaction in-memory benchmark PASS; 60 queries, p50 0.381 ms, p95 2.102 ms; not HTTP or PG SLA.
- Build attempted: next not found. Dependency installation DNS failure was observed on DEV 0.99.69; not reattempted this increment. Next/TS/Playwright missing in current source environment. Typecheck, 239 browser, 7 rich browser, 42 PG and 218 formal UAT NOT RUN. Automated target 984 = 696 + 239 + 7 + 42. No formal acceptance.

## Remaining audit findings / decisions
- Scope binding remains optional for compatible legacy API clients; production authentication/MFA, credential policy and binding enforcement remain release blockers. No claim of security certification.
- Idempotency deduplicates only identical actor/key requests; separate keys across devices are not globally deduplicated. Cash/stock checks based on expected amount rather than monotonic revision can have ABA risk; transaction version checks remain in place. No blanket command lock across all resource paths. Optimistic locking changes should be designed together with native reads, schema and UI; not silently activated here.
- Document preview/download access auditing remains outside normal command replay (existing design). Credential fingerprint uses existing scrypt policy, not a new credential vault. No new password policy.
- JSON mutex fails closed on stale lock; process-kill, power-loss and filesystem crash durability are not tested. PG adapter uses state-row locking and transaction rollback in source, but its behavior on actual PostgreSQL is unverified here. No dependency or schema change, no financial formula change, no regulatory policy change.

## Next gate
Stop feature increments for full cumulative Windows QA. Fresh extraction, Node >=22.9, local npm dependencies, confirm 0.99.70, run RUN_PG_ALL_QA.cmd against authorized local disposable PostgreSQL databases (see README). RUN_QA.cmd separately if JSON browser evidence desired. Return QA_RESULTS ZIP, QA_PG_RESULTS SUMMARY.json/postgres.log and QA_PG_APP_RESULTS SUMMARY.json/pg-scale.log, sanitized; no credentials or private backups. Remediate verified failures before UAT. Do not use real customer data.
