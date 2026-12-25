# Dedicated MFA recovery acceptance — NOT RUN

Use only isolated synthetic JSON/PostgreSQL DB and independent browser contexts for Admin, Owner and target. Enable a fresh random MFA key and required binding. Enroll all three accounts first. Never store screenshots of grant, secret, password, OTP or recovery code. Record only redacted status, request reference and outcome. This is additional to regular QA (which disables MFA).

| ID | Scenario | Expected | Status |
|---|---|---|---|
| REC-01 | Admin without enrolled MFA opens recovery | Scoped API denies list/action | NOT RUN |
| REC-02 | Enrolled Admin submits empty/short reason or wrong factor | Inline errors or server rejection; no grant | NOT RUN |
| REC-03 | Admin requests eligible same-tenant Teller | Pending record; reason, maker, expiry visible | NOT RUN |
| REC-04 | Owner reviews request | Target, reason and maker correct; no secret in list | NOT RUN |
| REC-05 | Admin attempts approval / cross-tenant target | API rejects; no mutation | NOT RUN |
| REC-06 | Owner approves with fresh TOTP | Grant displayed once; active target sessions revoked | NOT RUN |
| REC-07 | Cancel confirmation or navigate with unsaved action | No mutation; guard preserves form or explicit discard | NOT RUN |
| REC-08 | Simulate approval response loss | No automatic reapproval; inspect request; cancel/restart through authorized workflow | NOT RUN |
| REC-09 | Target enters wrong password or grant | No setup or session | NOT RUN |
| REC-10 | Target starts with valid grant near expiry | Manual secret and shortened lifetime visible; no session | NOT RUN |
| REC-11 | Wrong or expired new TOTP | Rejected, old MFA remains active | NOT RUN |
| REC-12 | Valid new TOTP | Replacement atomic; eight new codes displayed once; no session until login | NOT RUN |
| REC-13 | Replay grant or old recovery code | Rejected | NOT RUN |
| REC-14 | Cancel after approval or change assignment/credential | Redemption denied | NOT RUN |
| REC-15 | Two independent redemption finishes compete on PostgreSQL | At most one completion; no duplicate audit event | NOT RUN |
| REC-16 | Login/logout/password update | Correct scoped audit events, no sensitive values | NOT RUN |
| REC-17 | Keyboard navigation, focus, viewport 375/1366, refresh | No overflow, no automatic resubmission; secret discarded | NOT RUN |
| REC-18 | Cross-tab stale session or binding | Denied; no unintended approval or session issuance | NOT RUN |

Do not treat regular compatibility-mode QA as evidence for these scenarios.
