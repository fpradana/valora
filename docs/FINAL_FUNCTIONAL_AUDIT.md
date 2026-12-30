# FINAL FUNCTIONAL AUDIT (requirement-level)

Candidate a9a6548/571c01f. Regression 1668/1668 + Functional E2E 41/41 CI + reporting 22/22. Formal NOT_RUN. NO-GO.

| ID | Title | Implementation (first sources) | Tests (first) | Automated | Formal |
|---|---|---|---|---|---|
| FR-01 | Akses awal | src/auth.mjs; src/api.mjs | tests/auth-http.test.mjs; tests/security94.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-02 | Akun KUPVA BB | src/operations.mjs; src/auth.mjs | tests/admin23.test.mjs; tests/operations.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-03 | Profil KUPVA BB | src/admin-preflight9913.mjs; src/admin-history82.mjs | tests/company28.test.mjs; tests/admin-history9913.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-04 | Data nasabah | src/customer16.mjs; src/related-parties9914.mjs | tests/customer16.test.mjs; tests/customer60.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-05 | Kurs valas | src/rate-history71.mjs; src/operations.mjs | tests/backlog71.test.mjs; tests/operations.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-06 | Stok valas | src/stock-history54.mjs; src/operations18.mjs | tests/stock-history54.test.mjs; tests/operations18.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-07 | Pengaturan invoice dan integrasi | src/invoice-number98.mjs; src/invoice-template-history80.mjs | tests/backlog80.test.mjs; tests/functional98.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-08 | Jenis dokumen | src/product10.mjs; src/relational-shadow79.mjs | tests/backlog79.test.mjs; tests/product10.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-09 | Kas Tenant | src/finance.mjs; src/cash-history72.mjs | tests/finance.test.mjs; tests/cash-chain9965.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-10 | Daftar watchlist | src/compliance.mjs; src/compliance-context9912.mjs | tests/compliance.test.mjs; tests/compliance-context9912.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-11 | Penjualan (BNS) | src/domain.mjs; src/draft-payment52.mjs | tests/domain.test.mjs; tests/draft-payment52.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-12 | BNS threshold | src/domain.mjs; src/compliance.mjs | tests/underlying9911.test.mjs; tests/domain.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-13 | Pembelian (BNB) | src/domain.mjs; src/draft-payment52.mjs | tests/domain.test.mjs; tests/draft-payment52.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-14 | Import transaksi | src/import-format.mjs; src/import-security95.mjs | tests/import-read995.test.mjs; tests/security95.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-15 | Worklist Review | src/review-directory66.mjs; src/review-context9910.mjs | tests/review66.test.mjs; tests/review-context9910.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-16 | Transaksi Terhapus | src/domain.mjs; app/components/journal-worklist.jsx | tests/archive27.test.mjs; tests/archive-search55.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-17 | Transaksi | src/journal-page.mjs; src/workspace-query9916.mjs | tests/journal-page.test.mjs; tests/transaction-navigation9937.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-18 | Semua Transaksi | src/report15.mjs; src/report-detail.mjs | tests/report15.test.mjs; tests/backlog71.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-19 | Transaksi Konsolidasi | src/report15.mjs; src/report-detail.mjs | tests/report-gap999.test.mjs; tests/report15.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-20 | Rekap Transaksi | src/report-bucket78.mjs; src/report-drilldown53.mjs | tests/backlog78.test.mjs; tests/report-drilldown53.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-21 | Transaksi Threshold | src/report15.mjs; src/compliance.mjs | tests/report15.test.mjs; tests/analytics-polish9978.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-22 | TKT | src/report15.mjs; src/compliance.mjs | tests/report15.test.mjs; tests/analytics-polish9978.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-23 | TKM | src/report15.mjs; src/compliance.mjs | tests/report15.test.mjs; tests/analytics-polish9978.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-24 | Laporan Kurs: master/JISDOR, statistik BNS/BNB, pe | src/report15.mjs; src/rate-history71.mjs | tests/backlog84.test.mjs; tests/report15.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-25 | Transaksi Underlying: dokumen dan transaksi non-dr | src/underlying9911.mjs; src/report-detail.mjs | tests/underlying9911.test.mjs; tests/editor-ux9947.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-26 | Metode Pembayaran: rekap, metode, jumlah/nilai dan | src/report-drilldown53.mjs; src/report15.mjs | tests/backlog71.test.mjs; tests/report-drilldown53.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-27 | SIPESAT: tanggal daftar, ID PJK, kode/nama nasabah | src/report15.mjs; app/components/operations.jsx | tests/report15.test.mjs; tests/analytics-polish9978.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-28 | Transaksi per Pecahan: unit, jenis, mata uang, den | src/report-detail.mjs; src/report-drilldown53.mjs | tests/backlog87.test.mjs; tests/report-drilldown53.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-29 | LKU: tahun, unit, 12 bulan, view, buat/edit draft; | src/report15.mjs; app/components/operations.jsx | tests/report15.test.mjs; tests/analytics-polish9978.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| FR-30 | Beranda Admin: indikator operasional, tren, aktivi | src/dashboard-analytics51.mjs; src/dashboard-role.mjs | tests/analytics51.test.mjs; tests/workflow-polish9975.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| FR-31 | Monitoring Cabang: periode, unit, jenis, ranking/t | src/branch-history71.mjs; src/sql-monitor77.mjs | tests/monitoring-period89.test.mjs; tests/backlog71.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| DG-01 | goAML: ID laporan, ref/koreksi, tanggal, area alam | src/report15.mjs; src/compliance.mjs | tests/report15.test.mjs; tests/compliance.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| DG-02 | Integrasi: ID PJK SIPESAT, ID organisasi goAML, sa | src/product10.mjs; app/components/product10.jsx | tests/product10.test.mjs; tests/admin-compliance-polish9979.test.mjs | POLICY_BLOCKED (testable parts in regression) | NOT_RUN |
| DG-03 | Master Grade Uang: kode/label/hint, aktif, aksi; m | src/operations.mjs; src/product10.mjs | tests/operations22.test.mjs; tests/product10.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-04 | Nasabah Terhapus: CIF, profil ringkas, risk, PEP,  | src/customer16.mjs; src/compliance.mjs | tests/archive-search55.test.mjs; tests/customer16.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-05 | Split payment BNS/BNB: metode, nominal per leg, ar | src/draft-payment52.mjs; src/domain.mjs | tests/draft-payment52.test.mjs; tests/domain.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-06 | Import massal: kode trx, tanggal, BNS/BNB, tipe ID | src/import-format.mjs; src/import-security95.mjs | tests/security95.test.mjs; tests/import-read995.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-07 | Laporan Stok UKA: entitas, kode/nama valuta, pecah | src/report15.mjs; src/stock-history54.mjs | tests/backlog84.test.mjs; tests/stock-history54.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-08 | Deviasi kurs: kurs referensi, waktu/sumber, kurs u | src/rate-history71.mjs; src/operations.mjs | tests/backlog71.test.mjs; tests/operations.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-09 | Bantuan/Helpdesk, User Manual kontekstual (versi,  | src/workspace-registry9919.mjs; src/workspace-access83.mjs | tests/workspace-registry9919.test.mjs; tests/workspace83.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-10 | Riwayat stok: mata uang/jenis uang kertas-koin, pe | src/stock-history54.mjs; src/operations18.mjs | tests/stock-history54.test.mjs; tests/operations18.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-11 | Kas tertunda dan rekonsiliasi: saldo, setor/tarik/ | src/finance.mjs; src/cash-history72.mjs | tests/finance.test.mjs; tests/backlog74.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-12 | Stok minus sementara pada import (D*): simulasi pe | src/domain.mjs; src/import-format.mjs | tests/domain.test.mjs; tests/import-read995.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-13 | Wizard nasabah: cari minimum tiga karakter (demo), | src/form-validation993.mjs; src/customer-context9933.mjs | tests/wizard-read9934.test.mjs; tests/form-validation993.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-14 | Filter/jurnal, tab kerja, alias menu, label Indone | src/workspace-query9916.mjs; src/customer-navigation9936.mjs | tests/workspace-query9916.test.mjs; tests/transaction-navigation9937.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-15 | Role dan cabang: konteks tenant, cabang aktif, sta | src/auth.mjs; src/workspace-access83.mjs | tests/auth-http.test.mjs; tests/workspace83.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |
| DG-16 | Laporan 14 layar demo: definisi jumlah unik vs bar | src/report15.mjs; src/report-detail.mjs | tests/backlog71.test.mjs; tests/report-gap999.test.mjs | VERIFIED_AUTOMATED (regression/E2E) | NOT_RUN |

Verified non-policy: 33/33 automated (regression suite executes mapped tests; journeys cover transaction/shift/reporting). Formal owner acceptance separate NOT_RUN.
14 reports: reporting targeted 22/22 + aggregate populated reconciliation; individual expected/actual per report remains documented gap.
Defects: none critical/high confirmed. Owner blockers: policy, APPROVED_SIM_LIMIT, hosting, signing, manual/UAT, visual, authorization.
