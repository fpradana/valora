# FEATURE_READINESS_MATRIX

Candidate: befdd90ea2949644549704e466751d28e294405c (HEAD 38c64b0 docs).
Automated evidence only; formal manual/UAT NOT_RUN. Regression 1668 PASS is not feature proof.
E2E journey 2026-12-30 (JSON sandbox, synthetic): logins teller/manager/admin/other-tenant 200; dashboard/rates/stock/customers/transactions/reports/help/notifications/shifts 200; teller reviews+audit 403 SCOPE_DENIED; manager reviews 200; journal route 404 (UI journal via transactions); neg-stock sim requires idempotency key (400). PostgreSQL evidence: CI run 52571513927 SUCCESS.

| ID | Title | Status | Evidence |
|---|---|---|---|
| FR-01 | Akses awal | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-02 | Akun KUPVA BB | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-03 | Profil KUPVA BB | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-04 | Data nasabah | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-05 | Kurs valas | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-06 | Stok valas | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-07 | Pengaturan invoice dan integrasi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-08 | Jenis dokumen | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-09 | Kas Tenant | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-10 | Daftar watchlist | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-11 | Penjualan (BNS) | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-12 | BNS threshold | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-13 | Pembelian (BNB) | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-14 | Import transaksi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-15 | Worklist Review | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-16 | Transaksi Terhapus | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-17 | Transaksi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-18 | Semua Transaksi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-19 | Transaksi Konsolidasi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-20 | Rekap Transaksi | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-21 | Transaksi Threshold | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-22 | TKT | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-23 | TKM | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-24 | Laporan Kurs: master/JISDOR, statistik BNS/BNB, periode dan valas | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-25 | Transaksi Underlying: dokumen dan transaksi non-draft, filter, detail | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-26 | Metode Pembayaran: rekap, metode, jumlah/nilai dan detail | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-27 | SIPESAT: tanggal daftar, ID PJK, kode/nama nasabah, lahir, alamat, KTP | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-28 | Transaksi per Pecahan: unit, jenis, mata uang, denominasi, jumlah trx, | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-29 | LKU: tahun, unit, 12 bulan, view, buat/edit draft; saldo awal generate | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-30 | Beranda Admin: indikator operasional, tren, aktivitas, akses cepat | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| FR-31 | Monitoring Cabang: periode, unit, jenis, ranking/tren dan indikator pe | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-01 | goAML: ID laporan, ref/koreksi, tanggal, area alamat, ref PPATK, alasa | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-02 | Integrasi: ID PJK SIPESAT, ID organisasi goAML, sandi LKU; asal nilai  | POLICY_BLOCKED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-03 | Master Grade Uang: kode/label/hint, aktif, aksi; mata uang yang mengak | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-04 | Nasabah Terhapus: CIF, profil ringkas, risk, PEP, alasan, aktor/waktu, | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-05 | Split payment BNS/BNB: metode, nominal per leg, arah, rekening/ref, ta | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-06 | Import massal: kode trx, tanggal, BNS/BNB, tipe ID (NIK/SIM/NIB/Paspor | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-07 | Laporan Stok UKA: entitas, kode/nama valuta, pecahan, lembar, minimum, | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-08 | Deviasi kurs: kurs referensi, waktu/sumber, kurs usulan, toleransi, pe | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-09 | Bantuan/Helpdesk, User Manual kontekstual (versi, role, diperbarui, bu | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-10 | Riwayat stok: mata uang/jenis uang kertas-koin, pecahan, grade, kurs b | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-11 | Kas tertunda dan rekonsiliasi: saldo, setor/tarik/set, waktu, tipe, ju | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-12 | Stok minus sementara pada import (D*): simulasi per grup/pecahan, befo | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-13 | Wizard nasabah: cari minimum tiga karakter (demo), tanpa hasil, belum  | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-14 | Filter/jurnal, tab kerja, alias menu, label Indonesia, scope, sumber/w | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-15 | Role dan cabang: konteks tenant, cabang aktif, status profil, aksi dan | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |
| DG-16 | Laporan 14 layar demo: definisi jumlah unik vs baris, kurs aktual/mast | IMPLEMENTED_UNVERIFIED | trace refs in CP107 CSV; formal UAT NOT_RUN |

## Automated E2E execution (2026-12-30, scripts/functional-e2e.mjs)
39/39 PASS, 4 complete journeys (+REVIEW checker APPROVE->settlement->invoice, REVIEW REJECT) (BNS cash, BNB split: submit->settlement VERIFIED->invoice->duplicate blocked 422->persistence reload; checker approve REVIEW_BLOCKED when review NOT_REQUIRED; REVIEW scenario requires docs checklist DOCS_REQUIRED) (extended: BNB split, BNS bank, replay 409 no double-post, invalid import rejected, customer directory) mutations: BNS draft->customer/KYC->lines (total 1640000)->cash plan->info->submit SUBMITTED; maker self-approve blocked; cross-tenant 404; negative-stock invalid rejected 422; manager reports 200. Automated E2E PASS != formal human acceptance.
## Journey coverage
Setup/shift/KYC/BNS/BNB/approval/import/recon/handover/reports/backup: covered by targeted tests + CI PostgreSQL; full human journey NOT_RUN (188+218 package).
Release NO-GO.

Final closure 2026-12-30: 4 complete journeys, E2E 41/41, harness wired into Baseline CI. Shift closure safeguard SHIFT_PENDING verified; clean-fixture handover/closure, 14-report individual, recovery restore remain open evidence gaps. Formal NOT_RUN. NO-GO.

Shift lifecycle 2026-12-30 fresh fixture: open OPEN, duplicate 409 SHIFT_OPEN, close CLOSED, reclose 409 SHIFT_CLOSED immutability, persistence verified. Reports/recovery: CP97/CP104C/CP105B historical evidence reused; individual 14-report + PG restore not re-executed locally (disposable PG required, CI PostgreSQL gate covers). NO-GO.
