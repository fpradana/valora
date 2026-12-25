# VALORA — Route registry / tutorial inventory

59 explicit App Router patterns. Sample IDs are placeholders, not live records. Authorization and draft prerequisites remain enforced by the shell and scoped API; route availability does not confer permission. Unknown paths enter authenticated recovery. This is not a claim of browser verification.

| Route pattern | Capability | Breadcrumb |
|---|---|---|
| `/workspace` | dashboard | Workspace / Ringkasan |
| `/workspace/dashboard` | dashboard | Workspace / Ringkasan |
| `/workspace/exchange` | exchange | Workspace / Penukaran valas |
| `/workspace/imports` | imports | Workspace / Import transaksi |
| `/workspace/journal` | journal | Workspace / Jurnal transaksi |
| `/workspace/rates` | rates | Workspace / Kurs & harga |
| `/workspace/stock` | stock | Workspace / Inventaris |
| `/workspace/cash` | cash | Workspace / Kas & shift |
| `/workspace/accounting` | accounting | Workspace / Akuntansi |
| `/workspace/customers` | customers | Workspace / Nasabah |
| `/workspace/review` | review | Workspace / Worklist review |
| `/workspace/kyc-review` | kyc-review | Workspace / Review KYC |
| `/workspace/compliance` | compliance | Workspace / Kepatuhan |
| `/workspace/reports` | reports | Workspace / Laporan & analitik |
| `/workspace/audit` | audit | Workspace / Jejak audit |
| `/workspace/monitoring` | monitoring | Workspace / Monitoring cabang |
| `/workspace/settings` | settings | Workspace / Pengaturan |
| `/workspace/help` | help | Workspace / Pusat bantuan |
| `/workspace/stock/position` | stock | Workspace / Inventaris / Posisi stok |
| `/workspace/stock/opening` | stock | Workspace / Inventaris / Stok awal |
| `/workspace/stock/count` | stock | Workspace / Inventaris / Hitung fisik |
| `/workspace/stock/transfer` | stock | Workspace / Inventaris / Transfer stok |
| `/workspace/stock/history` | stock | Workspace / Inventaris / Riwayat stok |
| `/workspace/cash/position` | cash | Workspace / Kas & shift / Posisi kas |
| `/workspace/cash/movements` | cash | Workspace / Kas & shift / Mutasi kas |
| `/workspace/cash/shifts` | cash | Workspace / Kas & shift / Shift |
| `/workspace/cash/reconciliation` | cash | Workspace / Kas & shift / Rekonsiliasi |
| `/workspace/cash/pending` | cash | Workspace / Kas & shift / Settlement tertunda |
| `/workspace/settings/accounts` | settings | Workspace / Pengaturan / Pengguna & akses |
| `/workspace/settings/org` | settings | Workspace / Pengaturan / Organisasi |
| `/workspace/settings/master` | settings | Workspace / Pengaturan / Master data |
| `/workspace/settings/config` | settings | Workspace / Pengaturan / Konfigurasi |
| `/workspace/settings/invoice` | settings | Workspace / Pengaturan / Template nota |
| `/workspace/settings/documents` | settings | Workspace / Pengaturan / Jenis dokumen |
| `/workspace/settings/legal` | settings | Workspace / Pengaturan / Perizinan & bank |
| `/workspace/compliance/screenings` | compliance | Workspace / Kepatuhan / Screening |
| `/workspace/compliance/watchlist` | compliance | Workspace / Kepatuhan / Watchlist |
| `/workspace/compliance/cases` | compliance | Workspace / Kepatuhan / Case AML |
| `/workspace/compliance/rules` | compliance | Workspace / Kepatuhan / Aturan |
| `/workspace/rates/board` | rates | Workspace / Kurs & harga / Papan kurs |
| `/workspace/journal/archives` | journal | Workspace / Jurnal transaksi / Arsip transaksi |
| `/workspace/exchange/draft/[id]/nasabah` | exchange | Workspace / Penukaran valas / Draft / Nasabah |
| `/workspace/exchange/draft/[id]/rincian-valas` | exchange | Workspace / Penukaran valas / Draft / Rincian valas |
| `/workspace/exchange/draft/[id]/pembayaran` | exchange | Workspace / Penukaran valas / Draft / Pembayaran |
| `/workspace/exchange/draft/[id]/informasi-dokumen` | exchange | Workspace / Penukaran valas / Draft / Informasi & dokumen |
| `/workspace/exchange/draft/[id]/konfirmasi` | exchange | Workspace / Penukaran valas / Draft / Konfirmasi |
| `/workspace/journal/[id]/detail` | journal | Workspace / Jurnal transaksi / Detail transaksi |
| `/workspace/journal/[id]/invoice` | journal | Workspace / Jurnal transaksi / Nota transaksi |
| `/workspace/review/[id]/detail` | review | Workspace / Worklist review / Detail transaksi |
| `/workspace/review/[id]/invoice` | review | Workspace / Worklist review / Nota transaksi |
| `/workspace/customers/[id]/kyc` | customers | Workspace / Nasabah / Detail nasabah / Profil KYC |
| `/workspace/customers/[id]/identity` | customers | Workspace / Nasabah / Detail nasabah / Identitas |
| `/workspace/customers/[id]/history` | customers | Workspace / Nasabah / Detail nasabah / Riwayat transaksi |
| `/workspace/imports/batch/[id]` | imports | Workspace / Import transaksi / Detail batch |
| `/workspace/reports/[reportCode]` | reports | Workspace / Laporan & analitik / Preview laporan |
| `/workspace/reports/snapshot/[id]` | reports | Workspace / Laporan & analitik / Snapshot laporan |
| `/workspace/kyc-review/request/[id]` | kyc-review | Workspace / Review KYC / Pengajuan KYC |
| `/workspace/compliance/screenings/[id]` | compliance | Workspace / Kepatuhan / Screening / Detail screening |
| `/workspace/compliance/cases/[id]` | compliance | Workspace / Kepatuhan / Case AML / Detail case |
