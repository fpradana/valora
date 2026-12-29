# Owner closure checklist — VALORA v1.0 (one session, in order)

Release stays NO-GO until every mandatory gate below is closed with evidence.
Automated evidence never replaces formal manual/UAT acceptance or owner approval.

1. **Policy decisions** — approve/reject official thresholds & schemas (BNS/LKU/
   SIPESAT/goAML/JISDOR/watchlist, accounting/TKM/payment policy). Record in
   RELEASE_ACCEPTANCE_V1.0.md. Unblocks 14 CP107 policy rows + 33 CP111 steps.
2. **APPROVED_SIM_LIMIT** — explicitly approve or reject simulation limits for
   the 33 policy-blocked manual steps. Without it they stay NOT_RUN.
3. **Hosting target (CP110)** — choose provider/region, provision persistent
   PostgreSQL + DNS + TLS cert, set env per docs/CP110_HOSTING_RUNBOOK.md
   (names only in repo; secrets in provider vault). Then run 10 hosting checks.
4. **Windows signing (CP109)** — provide Authenticode certificate (or accept
   unsigned + SmartScreen warning in writing); run installer on owner PC /
   clean VM; record result.
5. **Manual QA (CP111)** — execute 188 steps, record PASS/FAIL per step with
   reviewer + evidence. Rehearsal map: scripts/cp111-cp112-rehearsal.mjs.
6. **UAT (CP112)** — execute 218 scenarios + 10 hosting checks, sign off per
   scenario. Automated rehearsal is preparation only.
7. **CP108 visual acceptance** — review Classic/Purity/Aura screenshots from
   scripts/cp108-evidence.mjs; accept or request changes per theme.
8. **Release authorization** — only after 1-7: authorize merge to main,
   release tag, and production deploy explicitly, in that order.
