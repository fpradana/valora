# Release acceptance
Current production NO-GO / commercial HOLD. Automated tests are supporting evidence, not formal UAT.
- 47 trace requirements reconciled; mandatory scope complete.
- All mandatory automated tests, build, typecheck, HTTP and actual PG gates pass on release candidate.
- 188 manual steps (750 instructions): actual evidence per step. Historical 33 POLICY_BLOCKED require explicit APPROVED_SIM_LIMIT for synthetic acceptance; other steps PASS or authorized APPROVED_ALTERNATIVE. No automatic promotion. Simulation approval does not authorize production.
- 218 formal UAT and 10 hosting checks: actual target evidence, mandatory cases pass; exceptions require documented authorized disposition, never waive safety-critical failures.
- No unexplained financial variance, duplicate posting, cross-tenant access, unresolved critical/high security issues.
- Three themes verified in browser; target UI rubric 95/100, rubric to be defined before CP108.
- Windows install/upgrade/uninstall/persistence and backup/restore verified on target.
- Approved business/security/regulatory policy, official format/schema validation where required; no real data/funds until authorized.
- Exact candidate, artifacts, operator docs, recovery runbook and release decision recorded. Main merge/tag/deployment only with explicit authorization.
