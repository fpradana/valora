# DEV 0.99.90 — dedicated MFA key rotation acceptance (pending)

Only isolated synthetic accounts and storage. This checklist does not claim PASS; regular browser/PG QA clears MFA keys and does not exercise these paths. The local JSON offline tool is not a PostgreSQL rotation utility. Use a separate reviewed harness for PG transaction verification, not a production database.

| ID | Scenario | Expected evidence | Status |
|---|---|---|---|
| KR01 | Upgrade legacy v1 encrypted record | Old authenticator still works; old codes remain single-use | NOT_RUN |
| KR02 | Active + prior keys configured | New enrollment uses active key; old enrolled account authenticates | NOT_RUN |
| KR03 | Read-only check | No persisted mutation; only aggregate counts returned | NOT_RUN |
| KR04 | Offline rotation on snapshot with two accounts | All authenticated envelopes migrated together; replay state retained | NOT_RUN |
| KR05 | Corrupt second record / absent old key | No partially committed changes | NOT_RUN |
| KR06 | Pending enrollments and approved recovery grants | Open flows cancelled during rotation; old grants cannot be used | NOT_RUN |
| KR07 | Old recovery code after rewrap | Works once; replay fails | NOT_RUN |
| KR08 | Recovery regeneration using browser with new active key | New codes work once; old codes revoked; sessions revoked | NOT_RUN |
| KR09 | Remove old key too soon | Readiness blocks; old recovery factor fails closed | NOT_RUN |
| KR10 | Retire previous key after all live references removed | Live-state check succeeds; no downgrade of auth | NOT_RUN |
| KR11 | Restore pre/post rotation backups | Correct matching key custody/configuration required; restore verified | NOT_RUN |
| KR12 | PG transaction harness for rewrap, concurrent login & rollback | Serialized transactions; replay and atomicity; canonical integrity | NOT_RUN |
| KR13 | Audit/UI/error redaction and workspace navigation | No keys, secrets, tokens, grants or codes exposed outside intended one-time UI | NOT_RUN |
| KR14 | Mixed binaries / rollback drill | 0.99.89 requires original snapshot and keys; prevent old binary against new records | NOT_RUN |

Production gates still open: external secret manager, controlled key custody/access, rotation across replicas, backup-key inventory, compromise response, and independent security review. No real credentials in evidence.
