# UI 1.0 candidate — matriks 59 pola route

Baseline 0.99.139-ux.1 → 0.99.139-ui.1. Semua route menerima kontrak visual global; tabel mencatat cakupan spesifik dan fixture terdekat, bukan klaim bahwa route telah dibuka di Next.js. Semua 59 route berstatus **runtime belum diverifikasi**. Alias dan route dinamis tetap dicatat secara terpisah.

| No | Route | Cakupan visual | Bukti fixture terdekat (tidak setara E2E) |
|---:|---|---|---|
| 1 | `/workspace` | Dashboard, KPI, chart, panel dan navigasi | visual-dashboard9939 / 9975 |
| 2 | `/workspace/dashboard` | Dashboard, KPI, chart, panel dan navigasi | visual-dashboard9939 / 9975 |
| 3 | `/workspace/exchange` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 4 | `/workspace/imports` | Upload, toolbar, tabel preview, tombol dan pagination | visual-fixture997 (representatif; bukan batch aktual) |
| 5 | `/workspace/journal` | Toolbar, tabel jurnal, detail dan ringkasan transaksi | visual-journal9941 |
| 6 | `/workspace/rates` | Filter, status, rate board dan tabel | ui-extra-fixture: rates / rates-board |
| 7 | `/workspace/stock` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 8 | `/workspace/cash` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 9 | `/workspace/accounting` | Header, nominal, ledger dan tabel | ui-extra-fixture: accounting |
| 10 | `/workspace/customers` | Filter, KPI, profil, dokumen dan tabel | visual-customer9942 / 9976 |
| 11 | `/workspace/review` | Toolbar, daftar, detail transaksi dan tombol tindakan | visual-journal9941 |
| 12 | `/workspace/kyc-review` | Tab, profil, dokumen, validasi dan status | visual-compliance9945 / customer9976 (representatif) |
| 13 | `/workspace/compliance` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 |
| 14 | `/workspace/reports` | Katalog, filter, ringkasan, preview dan snapshot | visual-report9946 / analytics9978 |
| 15 | `/workspace/audit` | Pencarian, filter dan tabel audit | ui-extra-fixture: audit |
| 16 | `/workspace/monitoring` | Grafik, metrik, filter dan tabel | visual-analytics9978 |
| 17 | `/workspace/settings` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 18 | `/workspace/help` | Spacing daftar langkah, bantuan dan feedback | ui-extra-fixture: help |
| 19 | `/workspace/stock/position` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 20 | `/workspace/stock/opening` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 21 | `/workspace/stock/count` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 22 | `/workspace/stock/transfer` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 23 | `/workspace/stock/history` | Tab, filter, ringkasan, tabel dan bulk action | visual-operational9943 |
| 24 | `/workspace/cash/position` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 25 | `/workspace/cash/movements` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 26 | `/workspace/cash/shifts` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 27 | `/workspace/cash/reconciliation` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 28 | `/workspace/cash/pending` | Tab, saldo, form dan tindakan kas | visual-operational9943 |
| 29 | `/workspace/settings/accounts` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 30 | `/workspace/settings/org` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 31 | `/workspace/settings/master` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 32 | `/workspace/settings/config` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 33 | `/workspace/settings/invoice` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 34 | `/workspace/settings/documents` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 35 | `/workspace/settings/legal` | Tab, form konfigurasi, tabel dan aksi | visual-admin9944 / governance9979 |
| 36 | `/workspace/compliance/screenings` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 |
| 37 | `/workspace/compliance/watchlist` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 |
| 38 | `/workspace/compliance/cases` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 |
| 39 | `/workspace/compliance/rules` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 |
| 40 | `/workspace/rates/board` | Filter, status, rate board dan tabel | ui-extra-fixture: rates / rates-board |
| 41 | `/workspace/journal/archives` | Toolbar, tabel jurnal, detail dan ringkasan transaksi | visual-journal9941 |
| 42 | `/workspace/exchange/draft/[id]/nasabah` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 43 | `/workspace/exchange/draft/[id]/rincian-valas` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 44 | `/workspace/exchange/draft/[id]/pembayaran` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 45 | `/workspace/exchange/draft/[id]/informasi-dokumen` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 46 | `/workspace/exchange/draft/[id]/konfirmasi` | Wizard, tab, form, ringkasan, validasi, action footer | visual-wizard9940 / 9975 |
| 47 | `/workspace/journal/[id]/detail` | Header detail, total transaksi, metadata, panel dan tabel | visual-journal9941 |
| 48 | `/workspace/journal/[id]/invoice` | Spacing nota layar, tabel mata uang dan alokasi, metadata, tindakan | ui-extra-fixture: invoice |
| 49 | `/workspace/review/[id]/detail` | Header detail, total transaksi, metadata, panel dan tabel | visual-journal9941 |
| 50 | `/workspace/review/[id]/invoice` | Spacing nota layar, tabel mata uang dan alokasi, metadata, tindakan | ui-extra-fixture: invoice |
| 51 | `/workspace/customers/[id]/kyc` | Filter, KPI, profil, dokumen dan tabel | visual-customer9942 / 9976 |
| 52 | `/workspace/customers/[id]/identity` | Filter, KPI, profil, dokumen dan tabel | visual-customer9942 / 9976 |
| 53 | `/workspace/customers/[id]/history` | Filter, KPI, profil, dokumen dan tabel | visual-customer9942 / 9976 |
| 54 | `/workspace/imports/batch/[id]` | Upload, toolbar, tabel preview, tombol dan pagination | visual-fixture997 (representatif; bukan batch aktual) |
| 55 | `/workspace/reports/[reportCode]` | Katalog, filter, ringkasan, preview dan snapshot | visual-report9946 / analytics9978 |
| 56 | `/workspace/reports/snapshot/[id]` | Katalog, filter, ringkasan, preview dan snapshot | visual-report9946 / analytics9978 |
| 57 | `/workspace/kyc-review/request/[id]` | Tab, profil, dokumen, validasi dan status | visual-compliance9945 / customer9976 (representatif) |
| 58 | `/workspace/compliance/screenings/[id]` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 (detail dinamis belum dirender) |
| 59 | `/workspace/compliance/cases/[id]` | Filter, status, tabel, tab, detail dan governance | visual-compliance9945 / governance9979 (detail dinamis belum dirender) |

## Kriteria runtime yang belum ditutup
- Buka setiap route dengan role yang berizin dan dataset showcase sintetis.
- Cek setiap heading, grid, panel, toolbar, tabel, label, error, badge, modal dan drawer di 375, 768, 1366, 1680 px; cek computed bounding boxes, scroll dan fokus.
- Bandingkan screenshot RC139 dengan kandidat pada dataset yang sama. Periksa gap efektif (termasuk margin ganda), clipping, kontras, panjang data dan status.
- Jalankan build, QA browser asli, regression business logic dan validasi print/PDF sebelum merge.
- Catat temuan per route dan jangan memberi PASS tanpa bukti.
