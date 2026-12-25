# VALORA BETA 0.1 — RC Preparation 5 (0.99.107)
Baseline: published ZIP 0.99.106. Windows QA deferred at user's request until beta candidate complete. Stable full-stack baseline remains 0.99.99 (1,160/1,160).

## Completed source changes
- Invoice header may be blank: use same-tenant synthetic company name for new issues (default VALORA Demo if profile absent). Optional subtitle may be blank: use address and phone reference when available; explicit text overrides. Existing legacy template records without subtitle remain unchanged. Footer still required. Plain-text validation rejects markup and control characters.
- Resolve header/subtitle before issuing and freeze result in transaction invoice_template. Draft previews use current settings; historical issued invoice reads never resolve against current profile. React invoice, HTML batch export and PDF renderer include subtitle. PDF still has existing WinAnsi limitations.
- Unsaved preview in administration dialog shows BNS/BNB examples, not actual next number; uses isolated sample counter (1/2 shared; 1/1 separate), WIB date and configured pattern. No API mutation or reservation. Existing saved next-number preview preserved.
- Optional header_mode and subtitle stored in versioned template; migration 0023 and typed projection/shadow updated. No dependency change. UI label updated RC Prep 5.
- SINTA 07-051 and 07-053 updated from extracted manual; retain partial status and NOT_RUN formal UAT.

## Evidence
79/79 targeted local tests passed (all beta files, backlog80, parity08, migration-plan9999, release99, invoice-pdf). Five new tests; no failures, skips or cancellations. Changed MJS syntax and 3 JSX parse checks pass. One additional browser and one PostgreSQL test authored, not executed. Final QA target 888 unit + 253 main browser + 7 rich browser + 47 PG + 16 security = 1,211. Full cumulative regression, production build, actual browser and PG NOT RUN. No claim of full feature parity or production acceptance.

## Remaining
Historical opening balance LKU with verified stock movements and explicit missing-history handling; review remaining manual steps and alternate controls; full visual acceptance; hosted browser and provisioning acceptance; distribution package. Format restrictions (DEMO, namespaces, SEQ last) and official KUPVA identity remain. Public hosting not configured. Do not request intermediate Windows QA.
