# CP95A (Claude) - report effective-parameter parity

- Branch: work/cp95a-claude. Base: 589eefdd7c0b8f03328cc139e5df288df1061833 (work/cp90-cp94 HEAD, CP91 integration candidate).
- Gap: the SUMMARY filter "Ekuivalen USD internal" was effective in the report but absent from the applied-parameters panel and the internal PDF header.
- Changed: src/analytics-polish9978.mjs, src/report-pdf.mjs, tests/cp95a-report-usd-parameter.test.mjs, this file.
- Scope: presentation only. Panel change reaches Classic, Purity and Aura through the shared helper; so does the PDF. No frozen file edited.
- Tests (Node 22.24.0, no dependency install): `node --test` on tests/{cp95a-report-usd-parameter,analytics-polish9978,beta-recap-usd120,beta-recap113,beta-all-report129,report15,report-view9946,report-gap999,hardening68,backlog72,backlog75,backlog78,backlog81,backlog84,backlog87,theme-isolation}.test.mjs: 64/64 PASS, 0 fail/skip/cancel. New tests: 1 of 2 fails without the source change.
- Not run: full regression, syntax QA, typecheck, build, smoke, PostgreSQL, browser/manual. CI not checked.
- Excluded: financial mutation, ledger, stock, authorization, migrations, accounting formulas, release config, static demo, themes.
## Follow-up: export header parity (from b51c9951)
- PDF (all editions) and printable HTML (Purity, Aura) now list Tampilan, Rincian konsolidasi and Ekuivalen USD internal through exportExtraParameterText(). PDF uses its own header line so long receipt filters do not push text off the page.
- Changed: src/analytics-polish9978.mjs, src/report-pdf.mjs, app/components/operations.jsx, tests/cp95a-report-usd-parameter.test.mjs, this file.
- Tests: same 16 files as above, 66/66 PASS, 0 fail/skip/cancel. Source syntax check 846/846 PASS. Printable HTML is checked by source assertion only, not rendered.
- Frozen-file limitations (not changed):
  - Classic printable HTML is built by printFile inside hash-frozen app/classic/operations.jsx, so it still omits Tampilan, Rincian konsolidasi and Ekuivalen USD internal. Classic PDF and on-screen panel are covered.
  - Classic still saves snapshots without the reportSaveReceipt check; unchanged by instruction.
- Next: review, CI, visual check of PDF and printable HTML. No merge; production HOLD.
