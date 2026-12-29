# CP107 Reconciliation Report (SINTA functional parity)

Generated deterministically by `node scripts/cp107-evidence.mjs` from `docs/CP107_TRACE_RECONCILIATION.csv`.
Inventory + synthetic evidence only. **Formal UAT is NOT_RUN; nothing here is formal acceptance.**

## Counts

- Requirements: 47/47 (FR 31, DG 16)
- Candidate refs: 622 raw, 604 unique per row, 0 missing
- Formal UAT: NOT_RUN 47
- IMPLEMENTED_SYNTHETIC_EVIDENCE: 18
- POLICY_BLOCKED_OFFICIAL: 14
- MANUAL_UAT_PENDING: 47 (trace-only, no synthetic-evidence label: 18)

## Disposition rules

- IMPLEMENTED_SYNTHETIC_EVIDENCE: >=1 existing source + >=1 existing test candidate AND (historical assessment beyond DOMAIN_TRACE_ONLY, OR a row-specific new-evidence lead, OR a verified supplemental module). Candidate existence alone is trace, not evidence.
- POLICY_BLOCKED_OFFICIAL: requirement depends on official schema/threshold/source/credentials (see POLICY_BLOCKED map); synthetic/internal surface may exist, official completion is blocked.
- MANUAL_UAT_PENDING: formal_uat is NOT_RUN in the CSV; automated/synthetic evidence is never relabelled as human manual acceptance.
- Labels combine with "+". No label means formal acceptance.

## Policy blockers (official surface; do not invent policy/schema/credentials)

- FR-03: Legal field map / real profile verification not approved
- FR-05: Official rate / JISDOR source not approved
- FR-08: Legal document-type mapping pending (FR-25 doc-type catalogue stays synthetic)
- FR-10: No official watchlist integration
- FR-12: No automatic legal threshold classification
- FR-21: Synthetic reporting only; no official approval
- FR-22: Synthetic reporting only; no official approval
- FR-23: Synthetic reporting only; no official approval
- FR-24: Official JISDOR not enabled
- FR-27: Synthetic SIPESAT-shaped reporting only; no official approval
- FR-29: Synthetic LKU-shaped reporting only; no official approval
- FR-31: Official threshold/TKT metrics not approved
- DG-01: goAML official schema/PPATK submission policy-blocked; internal draft only
- DG-02: SIPESAT/goAML/LKU integration identifiers & credentials not authorized

## Gaps addressed in this batch

- DG-09 help/manual: `src/help-manual.mjs` (role-scoped registry, search, notification contract; no fake send infra) + `tests/help-manual.test.mjs`. UI wiring/manual UAT still pending.
- DG-12 import negative stock: `src/import-negative-stock.mjs` (simulation + correction queue; negative posting never permitted) + `tests/import-negative-stock.test.mjs`. Import UI wiring/manual UAT still pending.
- DG-01 goAML: POLICY_BLOCKED_OFFICIAL for official schema/PPATK submission; internal draft only.
- FR-25/FR-08 document types: synthetic catalogue only; legal mapping policy-blocked.

## Per-row disposition

| Req | Title | Src | Test | Formal UAT | Disposition | Evidence lead / remaining review |
|---|---|---:|---:|---|---|---|
| FR-01 | Akses awal | 28 | 26 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP106 HTTP/browser security — MFA/recovery now separately runtime-tested in security suite; preserve own-password/login and beta account onboarding. |
| FR-02 | Akun KUPVA BB | 29 | 18 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP106 maker-checker/recovery security — DEV96: synthetic contact create/edit/clear implemented; VALORA RBAC and protected Admin retained. Contact optional for legacy compatibility, actual email/phone notifications not implemented. New browser acceptance pending. |
| FR-03 | Profil KUPVA BB | 9 | 4 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Verify all profile/address/license/bank fields; legal map and real verification not approved. |
| FR-04 | Data nasabah | 9 | 5 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP91 customer register synthetic PG — CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. |
| FR-05 | Kurs valas | 13 | 6 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. |
| FR-06 | Stok valas | 15 | 6 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. |
| FR-07 | Pengaturan invoice dan integrasi | 13 | 5 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV 0.99.97 optional series and monotonic counter advance implemented with tenant-scoped version check, collision guard, audit and typed SQL projection. Local regression passed; browser/PG retest pending. Periodic reset and flexible token patterns remain partial; official integration remains blocked. |
| FR-08 | Jenis dokumen | 7 | 3 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Synthetic catalogue add/edit/status; verify legal mapping later. |
| FR-09 | Kas Tenant | 12 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP105A cash request race/rollback — Deposit/withdraw and variance control; no direct arbitrary balance overwrite, preserve ledger and audit. |
| FR-10 | Daftar watchlist | 6 | 3 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Synthetic watchlist and screening; verify detail/filter; no official list integration. |
| FR-11 | Penjualan (BNS) | 9 | 6 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP84 BANK BNS; CP105A concurrency — BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. |
| FR-12 | BNS threshold | 5 | 2 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. |
| FR-13 | Pembelian (BNB) | 10 | 6 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP84 BANK BNB; CP105A DEV29 settlement race — BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. |
| FR-14 | Import transaksi | 4 | 3 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Atomic preview/commit, synthetic CSV/XLSX, explicit history; compare source column template and grouping semantics. |
| FR-15 | Worklist Review | 12 | 5 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP106 maker-checker; CP91 review rejection — Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. |
| FR-16 | Transaksi Terhapus | 5 | 4 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Archive instead of destructive delete; confirm search/filter/detail and historical retention. |
| FR-17 | Transaksi | 6 | 4 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. |
| FR-18 | Semua Transaksi | 6 | 5 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Internal ALL report; check fields, precise timestamp semantics, filtered export/PDF. |
| FR-19 | Transaksi Konsolidasi | 4 | 3 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Aggregate and separate line detail available since DEV999; compare required fields, search and exports. |
| FR-20 | Rekap Transaksi | 4 | 3 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. |
| FR-21 | Transaksi Threshold | 7 | 4 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV98: synthetic reporting gap implementation; verify browser and PostgreSQL and remaining SINTA field differences; no official approval. |
| FR-22 | TKT | 7 | 4 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV98: synthetic reporting gap implementation; verify browser and PostgreSQL and remaining SINTA field differences; no official approval. |
| FR-23 | TKM | 7 | 4 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV98: synthetic reporting gap implementation; verify browser and PostgreSQL and remaining SINTA field differences; no official approval. |
| FR-24 | Laporan Kurs: master/JISDOR, statistik BNS/BNB, periode dan valas | 4 | 3 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Internal rate report, exact denomination filters; official JISDOR not enabled. |
| FR-25 | Transaksi Underlying: dokumen dan transaksi non-draft, filter, detail | 7 | 4 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV96: directory metadata XLSX/PDF exports implemented, local domain/serializer tests passed; Compliance scope, filters and synthetic markers retained. Browser/PG acceptance pending; official reports not approved. |
| FR-26 | Metode Pembayaran: rekap, metode, jumlah/nilai dan detail | 4 | 3 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Payment legs and filter; verify actual vs allocation, detail and export. |
| FR-27 | SIPESAT: tanggal daftar, ID PJK, kode/nama nasabah, lahir, alamat, KTP/ID lain, CIF, NPWP; Excel/CSV (demo) | 6 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | CP104C SIPESAT stale preview/authorization — DEV98: synthetic reporting gap implementation; verify browser and PostgreSQL and remaining SINTA field differences; no official approval. |
| FR-28 | Transaksi per Pecahan: unit, jenis, mata uang, denominasi, jumlah trx, lembar, valas, IDR; Excel/PDF/detail | 4 | 3 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. |
| FR-29 | LKU: tahun, unit, 12 bulan, view, buat/edit draft; saldo awal generated/input, pembelian per valuta, kurs, transaksi pembentuk | 6 | 4 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — DEV98: synthetic reporting gap implementation; verify browser and PostgreSQL and remaining SINTA field differences; no official approval. |
| FR-30 | Beranda Admin: indikator operasional, tren, aktivitas, akses cepat | 6 | 4 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. |
| FR-31 | Monitoring Cabang: periode, unit, jenis, ranking/tren dan indikator perhatian | 8 | 6 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. |
| DG-01 | goAML: ID laporan, ref/koreksi, tanggal, area alamat, ref PPATK, alasan, tindakan, indikator, jumlah transaksi; pilih kandidat/jenis saran/periode, review, summary, simpan, generate XML, riwayat. | 4 | 2 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-02 | Integrasi: ID PJK SIPESAT, ID organisasi goAML, sandi LKU; asal nilai pusat, scope cabang, histori perubahan. | 6 | 2 | NOT_RUN | POLICY_BLOCKED_OFFICIAL+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-03 | Master Grade Uang: kode/label/hint, aktif, aksi; mata uang yang mengaktifkan grade. | 3 | 2 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-04 | Nasabah Terhapus: CIF, profil ringkas, risk, PEP, alasan, aktor/waktu, unit; cari dan filter unit/jenis/tanggal hapus. | 7 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-05 | Split payment BNS/BNB: metode, nominal per leg, arah, rekening/ref, tanggal, catatan; tunai, bank, QRIS, debit, kredit, e-wallet, cek/giro, lainnya sesuai konfigurasi. | 8 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP84 BANK settlement (partial; not all methods) — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-06 | Import massal: kode trx, tanggal, BNS/BNB, tipe ID (NIK/SIM/NIB/Paspor/Lainnya), nomor, valuta, pecahan, lembar/nilai, kurs, metode, sumber dana, tujuan; manual .xlsx/.csv; demo .xlsx. | 3 | 2 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-07 | Laporan Stok UKA: entitas, kode/nama valuta, pecahan, lembar, minimum, aktif; keyword, valuta, stok kosong; Excel/PDF. | 3 | 2 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-08 | Deviasi kurs: kurs referensi, waktu/sumber, kurs usulan, toleransi, persentase deviasi, konfirmasi/otorisasi. | 3 | 2 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-09 | Bantuan/Helpdesk, User Manual kontekstual (versi, role, diperbarui, buka tab); notifikasi. | 3 | 2 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. Supplemental: src/help-manual.mjs, tests/help-manual.test.mjs. |
| DG-10 | Riwayat stok: mata uang/jenis uang kertas-koin, pecahan, grade, kurs beli, jumlah, nilai, lokasi, sebelum/sesudah, waktu, aktor, alasan, ref transaksi. | 4 | 2 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-11 | Kas tertunda dan rekonsiliasi: saldo, setor/tarik/set, waktu, tipe, jumlah, saldo sesudah, catatan, aktor; tanggal/status rekonsiliasi. | 10 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP105A cash request race; CP105B recovery — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-12 | Stok minus sementara pada import (D*): simulasi per grup/pecahan, before/after, selisih, alasan, referensi, queue koreksi. | 3 | 2 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. Supplemental: src/import-negative-stock.mjs, tests/import-negative-stock.test.mjs. |
| DG-13 | Wizard nasabah: cari minimum tiga karakter (demo), tanpa hasil, belum dipilih, data wakil, kelengkapan dan kemutakhiran ≤6 bulan (teks UI). | 8 | 5 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-14 | Filter/jurnal, tab kerja, alias menu, label Indonesia, scope, sumber/waktu data, state kosong/memuat/gagal/terbatas. | 21 | 13 | NOT_RUN | MANUAL_UAT_PENDING | No row-specific newer evidence assigned yet — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-15 | Role dan cabang: konteks tenant, cabang aktif, status profil, aksi dan izin dokumen. | 14 | 7 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP106 tenant isolation; CP74 RBAC — Retain DG requirement and existing acceptance; triage before closed beta. |
| DG-16 | Laporan 14 layar demo: definisi jumlah unik vs baris, kurs aktual/master, USD ekuivalen, split, periode, scope, export. | 9 | 4 | NOT_RUN | IMPLEMENTED_SYNTHETIC_EVIDENCE+MANUAL_UAT_PENDING | CP104C snapshot/export integrity (not field parity) — Retain DG requirement and existing acceptance; triage before closed beta. |

## Missing candidate files

- None.
