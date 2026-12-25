## CP58 — Security boundary hardening and dedicated QA readiness

Baseline CP57 passed local PostgreSQL integration 51/51 and browser 268/268. CP58 is a development candidate, not a new verified runtime baseline.

- Shared canonical session identity validator rejects malformed role, mismatched account ID, non-boolean active status and malformed governance markers. Native SQL authentication reuses the same canonical authentication boundary. Governance checks canonical account identity and requires a tenant-scoped unassigned SuperAdmin.
- Unknown canonical roles fail closed in rehearsal permission projections.
- Direct native SQL adapter refuses nonzero or malformed rehearsal flags before acquiring a database connection; PostgreSQL dynamic RBAC remains disabled.
- Dedicated Windows security runner `RUN_CP58_SECURITY_QA.cmd` packages only the exact matching sanitized security summary, no raw credentials, private state or backups. The original strict security suite contains 12 HTTP and 4 browser scenarios. This wrapper does not itself prove Dynamic RBAC PostgreSQL support.
- Eight new unit tests; release gate target 1415. Targeted 26/26, session regression 24/24 (overlap; do not sum), syntax 747/747. Full regression incomplete: shards 2 and 4 finished 723/723; shards 1 and 3 stopped by execution limit after 550 observed TAP passes, with no observed failures. Do not treat these as completed suites. See logs and regression-summary.json.
- Actual PostgreSQL security, Next production build, Playwright and PowerShell execution not performed on CP58. Existing CP55/CP57 evidence is historical. Do not activate PostgreSQL RBAC or full operational Super Admin yet. No migration, financial formulas, theme UI or static demo changes.

When runtime QA is requested, extract in a separate folder and run `RUN_CP58_SECURITY_QA.cmd` with a local disposable PostgreSQL server. Upload only the sanitized ZIP in `QA_CP58_SECURITY_RESULTS`. Full regression and all applicable release gates still need verification. The previous general runner `RUN_CP57_QA.cmd` remains available for normal regression (its wrapper metadata is CP57); its results must not be mistaken for the original CP57 source fingerprint. No production acceptance or formal UAT.
