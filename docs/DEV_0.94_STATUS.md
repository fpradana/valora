# DEV 0.94 — Local API perimeter hardening
Baseline Windows DEV 0.84 HF1: 458/458 PASS. Source from DEV 0.93. No change to financial rules or relational write authority.

## Implemented
- API now validates URL and Host for both read and write requests before store initialization; supported loopback hosts localhost and 127.0.0.1, matching normalized port. Origin is checked when supplied; Fetch Metadata same-origin required when supplied, except GET direct navigation (`none`). Missing browser metadata remains compatible with local CLI. Explicitly no LAN/reverse-proxy/custom-host support; local simulator only. HTTPS cookie behavior unchanged. Next internal hostname alias compatibility covered by existing tests; Next full runtime pending.
- Legacy HTTP demo server rejects foreign Host, wrong bound port, and absolute/network-path request targets before serving assets/API. This is not a claim of full Next static-page Host filtering.
- Reject ambiguous API path segments (empty, percent-encoded or outside supported URL-safe ASCII grammar), malformed percent-encoded UTF-8, empty/duplicate/control query fields. URL normalization before dispatch remains framework behavior; no blanket claim of all path aliases rejected.
- JSON rejects nonfinite numeric values (including nested arrays), inconsistent declared length, unsupported content encoding. Existing bounds, prototype-sensitive field and UTF-8 guards retained. Streaming cancellation errors do not replace intended size error. No new dependency.

## Evidence
289/289 backend and local HTTP tests PASS, no skips; 8/8 JSX syntax only; rich seed 102 transactions, 44 shifts, 97 ledger entries; debit=credit=462798500. Three new tests include direct dispatch and real loopback legacy HTTP. New standard browser scenario exercises Next API negative requests, NOT_RUN. No new PG scenario, existing 39 prepared. Target 289+149+7+39=484 pending Windows. 216 UAT rows; new one NOT_RUN. Formal SINTA status unchanged.

## Remaining
Full Next.js build, TypeScript, browser and actual PostgreSQL NOT_RUN since 0.84 HF1; validate host normalization on actual Next server. No production readiness, external penetration test, TLS termination/reverse proxy configuration, MFA/recovery, complete security audit, or relational cutover. Financial write and real data gate remain locked. Next focus: session/authorization and import/export controls, then performance/reliability.
