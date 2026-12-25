# CP46 — iterations 145–149

Cumulative CP45. Existing ordinary workspace, financial calculations and static demos remain unchanged. This checkpoint adds a **separate, server-gated governance workspace**, not full Super Admin business access. Existing build identity retained for compatibility.

| Iteration | Scope |
| --- | --- |
| 145 | Separate `/permission-governance` page, default-off server guard, scoped Super Admin login, MFA and memory-only session binding. |
| 146 | Full policy editor for 5 roles × 17 modules and 4 advanced action flags per role, role-level draft, module search, counts, no self-edit. |
| 147 | Server-authoritative preview with exact request/diff verification, impact counts, fresh password + unused TOTP, optimistic revision, no automatic mutation retry, timeout and uncertain-outcome recovery. |
| 148 | Revision history (latest 50), actual historical values, local expiry and logout, scoped responsive theme styles for Classic/Purity/Aura. |
| 149 | Contract and security regression, source syntax check, archive integrity. |

## Run (disposable local rehearsal only)

Use CP45 offline provisioning sequence described in `docs/checkpoint-v20-45-evidence/README.md`. Both `VALORA_RBAC_REHEARSAL=1` and `VALORA_SUPER_ADMIN_REHEARSAL=1` must be set before starting Next with JSON storage, no DATABASE_URL, simulation mode and a securely configured MFA encryption key. No default Super Admin, no automatic provisioning. Install project dependencies, start the existing local Next dev script, then open `http://127.0.0.1:3000/permission-governance` (adjust port if explicitly configured). Normal root login remains unchanged and this URL is unavailable when the server guard is disabled. Do not enable these flags on a real-data system or expose it publicly.

Login uses the same existing VALORA cookie: it intentionally replaces a normal browser session, and the page warns before login. Binding stays in memory, not storage. Reloading the page requires a fresh login and unused TOTP. The server supplies the idle window (60–300 seconds); the UI uses the login start time conservatively and the server remains authoritative. No automatic extension. Password and TOTP fields clear on submit; the form is disabled before hydration. Requests time out at 20 seconds with no automatic retries. Unknown write outcomes / revision conflict block further edits until policy refresh. The operator should inspect the latest history before retrying. Logout failure is explicitly reported as unconfirmed server revocation.

## Coverage and limits

UI supports all **configured** feature/advanced keys, not all live actions. Runtime is still partial as in CP44/45. Preview uses server policy and real affected-account/session record counts; preview is not a guarantee of grants. No settlement/handover/accounting expansion, no ordinary Super Admin access, no PostgreSQL adaptation. Single component with three scoped presentation variants, not three separately implemented pages. No normal sidebar changes. Static demo untouched. No secrets included in evidence; tests use synthetic data.

Regression: see `targeted-test.log` and `syntax.log`. In-process HTTP tests exercise the browser client contract against actual CP45 dispatcher; fetch mock tests inspect transport options. No Next/React dependencies installed in this environment; no production build, full typecheck, real browser interaction, visual screenshots, PostgreSQL, full regression or UAT. Syntax parsing is not a substitute for build or browser validation.
