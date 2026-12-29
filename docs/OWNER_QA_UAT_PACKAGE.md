# Owner QA/UAT execution package

Formal acceptance only. Automated rehearsal is preparation, never acceptance.
Candidate: see docs/RELEASE_CANDIDATE_MANIFEST.md. Synthetic data only.

## Execution order
1. CP111 manual QA: 188 steps in CSV order (module order).
   Policy-blocked steps need APPROVED_SIM_LIMIT first (see OWNER_CLOSURE_CHECKLIST).
2. CP112 UAT: 218 scenarios in CSV order (P0 first within role flow).
3. Hosting: 10 checks, only after CP110 target exists.

## How to record
Use `docs/OWNER_QA_UAT_PACKAGE.csv`: fill result_pass_fail (PASS/FAIL),
evidence_link_or_file (screenshot/log), reviewer. Do not edit formal_status
to PASS without reviewer + evidence. Expected result column is the pass bar;
for CP111 the gap_original note states the known limitation to verify.
