# CP42 — partial development checkpoint
Baseline: VALORA_V20_CHATGPT_CHECKPOINT_41.zip. Node v22.16.0.

- Iteration 128: internal offline staging of one disabled SuperAdmin per tenant; random salt, scrypt password hash, existing encrypted MFA enrollment.
- Iteration 129: internal enrollment confirmation and restart, tenant/password/token checks, five-minute enrollment expiry; no session or activation. JSON-store persistence tested. No CLI or HTTP exposure. Do not use for production provisioning.
- Iteration 130: read-only permission impact preview, scoped account/session record counts, explicit legacy navigation limitations. No live grant or API/UI integration.
- Iteration 131: targeted regression (76 passed, 0 failed, 0 skipped), four syntax checks.

Scope decisions: staged username uses sa- prefix; minimum password length 20; one staged SuperAdmin per tenant until recovery lifecycle is designed. Secrets and recovery codes returned only to trusted offline caller; never log them. Functions must run within store transactions; failed MFA confirmation attempt counts must be committed. No actual accounts or credentials are bundled. JSON testing only; PostgreSQL compatibility, full regression, browser, production build, all API classification, permission UI and live grant remain pending. Existing app behavior and source files unchanged. SuperAdmin cannot log in, Admin cannot yet receive transaction write access. This is not a release candidate.
