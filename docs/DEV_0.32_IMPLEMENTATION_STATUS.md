# DEV 0.32 — Transaction Wizard Stabilization

Baseline: exact DEV 0.31 ZIP; Windows QA 2026-12-05T12-24-18-058Z: 193/193 backend, 142/143 browser, 19/19 PG; production build/typecheck PASS. QA-001 BNB fails waiting for Penukaran valas after Simpan & keluar. DEV31 delayed document modal regression passed. Mixed scale 10,120 records PASS.

## Actual delta
- `Wizard` now receives an ungated `exitDraft` callback instead of a second `call()` wrapper. `runDraftExit` owns the single existing synchronous operation lock; awaits active-step persistence before returning to exchange. On rejection, it does not navigate and does not automatically replay a mutation. The original gate and shared FormDialog lifecycle stay intact.
- Inspected call sites in all eight JSX components (including passed reload, openDetail, form callbacks); no other direct nested `await call()` found. Not a proof against every possible asynchronous race.
- Existing QA-001 BNB lines, reopening, settlement and handover scenario unchanged. Existing DEV31 delayed modal and duplicate submit scenario unchanged. Added a browser BNS scenario for save/exit from lines and payment, API readback and reopen. No browser scenario weakened.
- Three unit tests exercise single-gate ordering and duplicate suppression, failed save without navigation and retry, and failed navigation without automatic mutation replay. These model the gate; actual React/browser behavior requires Windows QA.
- Version, health gate, reports and disposable DB names bumped. No domain, schema, financial rule, dependency or UAT/feature-parity change. Sandbox only.

## Verification
Local Node backend 196/196 PASS; 8/8 JSX transpilation PASS; edited JS syntax PASS. Actual Next build, TypeScript project, browser, PG and scale NOT_RUN in builder. Windows target 196 + 144 + 19 = 359. Mixed workload retained. No production approval.

## QA only (no new development DB required)
Extract fresh folder, npm.cmd install, npm.cmd pkg get version (0.32.0), .\RUN_PG_ALL_QA.cmd. Do not upload secrets or .env.local. Existing DEV31 DB need not be removed. Source change verified locally; bug closure pending Windows browser result.
