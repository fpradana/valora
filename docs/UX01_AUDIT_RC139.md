# VALORA UX 0.1 — Audit awal RC139

**Baseline:** build 0.99.139; 9 Desember 2026. Source tidak diubah.

## Metode dan batasan
- Source: `VALORA_BETA_0.1_RC139_QA_Remediation.zip`; arsip QA: `valora-beta-0.1-rc139.zip` (218 PNG, termasuk pengulangan role/viewport dan state). Registry mengembalikan 59 pola route (termasuk alias dashboard, route dinamis dan subhalaman). 35 file JSX di app/components.
- Audit awal berdasarkan registry, shared UI, CSS dan sampel contact sheet screenshot QA. Kolom bukti adalah rujukan screenshot yang tersedia atau konteks terdekat, bukan jaminan setiap route sudah dirender langsung. `-` = belum ada bukti langsung yang dinilai. Screenshot tinggi diperkecil saat contact sheet sehingga detail piksel belum dapat diputuskan. Semua rekomendasi belum diuji di browser; tidak ada klaim PASS. Dataset Showcase belum diterapkan dalam runtime sesi ini.
- P0 = didahulukan karena risiko workflow/keuangan; P1 = penting untuk kematangan dan konsistensi; P2 = polish. Prioritas bukan klasifikasi bug fungsi atau bukti gagal aksesibilitas.
- Audit tidak mengubah API, RBAC, perhitungan, database, nota cetak atau batas simulasi.

## Temuan fondasi terukur (source)
| ID | Bukti | Dampak / keputusan |
|---|---|---|
| F01 | `public/valora.css`: 1.233 baris; 76 `!important`; 148 `@media`; nilai tertulis gap 33, padding 128, margin 53, font-size 53, radius 23 | Audit cascade sebelum normalisasi; bukan semua nilai salah. Buat token spacing dan ukuran komponen; pertahankan pengecualian yang dibuktikan. |
| F02 | CSS baris 408–483: main gap 20px (mobile 14px), header panel padding-bottom 12px + margin-bottom 16px; wizard baris 574+: gap 14px, panel 18px | Ritme halaman berbeda, perlu definisi hierarchy section/panel/control. |
| F03 | CSS baris 600: picker button margin-top 23px; baris 987–1020 grid filter dan media khusus | Offset tetap rentan label wrap/error. Gunakan layout grid label-control dan alignment, bukan magic number. |
| F04 | CSS baris 433: select inset 14px, padding-right 43px !important | Sudah ada perbaikan caret; jangan klaim cacat semua dropdown. Uji computed style seluruh select dan pagination. |
| F05 | CSS baris 473+: min-width:max-content untuk sel status/aksi, nowrap; mobile min-width tabel 460px | Pertahankan scroll internal tabel, cek aksi panjang dan kolom kunci, hindari viewport overflow. |
| F06 | `ui.jsx`: Btn, Field, Select, CheckField, UploadField, Panel, Notice, Metric, Table, Dialog | Shared primitives adalah pengungkit perubahan lintas halaman; periksa error/helper/disabled/loading/focus/empty. |
| F07 | Bukti QA: dashboard role berbeda, jurnal/worklist KPI + filter besar, katalog report + filter panjang, detail KYC/review memanjang | Prioritas: task-first layout, disclosure filter advanced, hierarki status, section anchor. |

## Matriks 59 pola route

Setiap baris berisi rekomendasi audit awal dan referensi gambar untuk pemeriksaan lanjutan. Tidak ada status PASS atau klaim pengukuran gap per elemen.

| No | Route | Prioritas | Temuan / pemeriksaan dan perubahan yang diusulkan | Bukti screenshot |
|---:|---|---|---|---|
| 1 | `/workspace` | P1 | dashboard alias; samakan shell dan title, jangan buat layout duplikat. | admin-01_1366.png |
| 2 | `/workspace/dashboard` | P1 | KPI band kompak; urutkan aksi prioritas per role, konsisten tinggi kartu, header chart dan legenda; bedakan scope/period. | admin-01_1366.png; manager-01_1366.png; teller-02_dashboard.png; compliance-01_1366.png |
| 3 | `/workspace/exchange` | P0 | Jual/beli harus mudah dibedakan, CTA jelas; daftar draft di bawah dengan status dan jarak header; jangan terlalu banyak kartu. | teller-01_Penukaran_valas.png |
| 4 | `/workspace/imports` | P1 | Jadikan upload, template, konfirmasi dan preview satu alur; checkbox dan tombol tidak saling mepet saat wrapping; riwayat sebagai panel sekunder. | DEV13_Import_1366.png; Import_CSV_preview.png; DEV993_import_negative.png |
| 5 | `/workspace/journal` | P0 | KPI delapan kotak dan filter memenuhi viewport; pindahkan filter lanjutan ke disclosure, jaga nilai aktif terlihat, tabel sebagai fokus; kelompokkan ekspor. | DEV12_Filter_1366.png; DEV12_Filter_1680.png; teller-01_Jurnal_transaksi.png |
| 6 | `/workspace/rates` | P1 | Favorit, KPI, filter dan daftar kurs punya bobot visual hampir sama; fokus pada daftar dan aksi edit, sejajarkan grid dan header numerik. | admin-01_Kurs___harga.png; DEV09_rate_favorites.png |
| 7 | `/workspace/stock` | P1 | Standarkan tab, ringkasan dan filter lintas subhalaman; kelompokkan kontrol lokasi; jaga tombol aksi baris tidak terpotong. | admin-01_Inventaris.png; DEV21_stock_tabs.png |
| 8 | `/workspace/cash` | P0 | Saldo dan status shift sebagai fokus; tabel posisi/mutasi dan CTA rekonsiliasi dipisahkan jelas; kurangi panel kosong saat data sedikit. | DEV50_Cash_Workspaces.png |
| 9 | `/workspace/accounting` | P1 | Ledger dan akun perlu hierarki berbeda; saldo tabular rata kanan, pisah notice simulasi dari tabel, pagination konsisten. | admin-01_Akuntansi.png |
| 10 | `/workspace/customers` | P0 | Daftar nasabah terkubur setelah KPI, monitoring dan filter; naikkan pencarian inti; filter advanced terlipat dengan count; aksi tambah konsisten. | DEV16_customer_directory.png; DEV50_CIF_Profile_Filter.png |
| 11 | `/workspace/review` | P0 | 8 KPI dan catatan panjang mendahului antrean; ringkas metrik, prioritaskan tabel dan filter, tampilkan alasan blokir di dekat aksi. | DEV71_Worklist_Server_Filter.png |
| 12 | `/workspace/kyc-review` | P0 | Pisahkan pengajuan, review dokumen dan perubahan profil; jadikan antrean utama jelas; jangan menumpuk tiga tabel tanpa pemisah yang kuat. | compliance-02_Review_KYC.png; KYC_approved.png |
| 13 | `/workspace/compliance` | P0 | Tab, warning, KPI, screening dan tindakan harus berbeda level; label risiko berbeda dari keputusan; pertahankan peringatan simulasi. | compliance-02_Kepatuhan.png |
| 14 | `/workspace/reports` | P1 | Katalog tile dan filter memenuhi layar; kelompokkan katalog, tampilkan report aktif, gunakan toolbar filter yang konsisten, hasil jadi fokus. | admin-01_Laporan___analitik.png; DEV15_report_analytic.png |
| 15 | `/workspace/audit` | P1 | Audit log: prioritaskan event, aktor, waktu; filter panjang diberi grid elastis; metadata sekunder jangan berukuran sama dengan event utama. | DEV25_Audit_Filter_Sort.png |
| 16 | `/workspace/monitoring` | P1 | Bedakan monitoring hari ini, historis dan ranking; satu filter scope/period, chart dan tabel dengan margin jelas. | admin-01_Monitoring_cabang.png; DEV71_Historical_Monitoring.png |
| 17 | `/workspace/settings` | P1 | Tab administrasi berupa grid tampak seperti tombol filter; buat subnavigasi jelas, filter hanya untuk tab aktif, konsisten CTA header. | admin-01_Pengaturan.png |
| 18 | `/workspace/help` | P2 | Periksa hierarchy panduan, pencarian, link rute, panjang paragraf dan focus; belum ada tangkapan langsung yang dinilai. | - |
| 19 | `/workspace/stock/position` | P1 | KPI stok dan kontrol pencarian bersaing; pisahkan lokasi default dan filter, sejajarkan reset dengan field, nominal rata kanan. | DEV06_stock_filtered.png; DEV16_stock_filter.png |
| 20 | `/workspace/stock/opening` | P0 | Form stok awal, download template, upload, preview dan commit harus jelas tahapnya; pisahkan aksi destruktif dan CTA; checkbox dekat konteks. | DEV11_Opening_preview.png; DEV11_Opening_committed.png |
| 21 | `/workspace/stock/count` | P0 | Kelompokkan lokasi/hitung baru/riwayat; modal detail dengan body scroll, header dan footer tetap terjangkau. | DEV18_Stock_Count.png; DEV19_Stock_Count_Detail.png |
| 22 | `/workspace/stock/transfer` | P0 | Periksa grid asal/tujuan, pecahan, kuantitas dan ringkasan; ruang 16–24 px antara input dan konfirmasi; preview transfer sebelum commit. | - |
| 23 | `/workspace/stock/history` | P1 | Dua tabel histori perlu judul, periode dan pagination independen; kelompokkan filter per tabel. | DEV17_stock_history.png; DEV54_Stock_History_Date.png |
| 24 | `/workspace/cash/position` | P0 | Tampilkan saldo, lokasi dan shift sebelum aksi; kelompokkan buka/tutup/reconcile tanpa menggeser baris saat label panjang. | DEV50_Cash_Workspaces.png |
| 25 | `/workspace/cash/movements` | P0 | Pisahkan editor mutasi dari daftar riwayat; beda warna semantik masuk/keluar beserta teks; nominal rata kanan. | DEV9921_tab_read_lifecycle.png |
| 26 | `/workspace/cash/shifts` | P0 | Buka/tutup shift harus punya status, saldo, catatan dan aksi yang terpisah; cek layout error dan dialog dengan keyboard. | - |
| 27 | `/workspace/cash/reconciliation` | P0 | Ringkasan selisih, filter histori dan proses review harus terpisah; angka expected/actual/difference rata kanan. | DEV38_Cash_Reconciliation_Filter.png |
| 28 | `/workspace/cash/pending` | P0 | Tampilkan umur settlement, prioritas dan aksi valid; cek kolom panjang dan no-action reason tanpa overflow. | - |
| 29 | `/workspace/settings/accounts` | P1 | Tabel akun, filter role/status, tambah pengguna dan reset operator; pindahkan aksi sekunder ke area terpisah, modal aman. | DEV25_Reset_Operator.png; admin-01_Pengaturan.png |
| 30 | `/workspace/settings/org` | P1 | Pisahkan tabel cabang dan loket dengan 24 px; header dan tombol tambah per tabel; jangan samakan empty/error state. | Admin_org_QA.png |
| 31 | `/workspace/settings/master` | P1 | Katalog master perlu kategori, filter dan tindakan aktif/nonaktif yang jelas; align tabel kode/nama/status. | DEV22_master_inactive.png |
| 32 | `/workspace/settings/config` | P1 | Periksa section konfigurasi, bantuan dan status kebijakan; aturan sensitif jangan hanya pakai warna; form kelompok 24 px. | - |
| 33 | `/workspace/settings/invoice` | P1 | Editor template dan preview nota sebaiknya dua area; jaga lebar preview, field nomor dan save/reset tidak mepet; print tidak diubah. | DEV98_Invoice_Number_Preview.png |
| 34 | `/workspace/settings/documents` | P1 | Daftar jenis dokumen fokus; modal tambah field gap konsisten dan footer terpisah, status inactive mudah dipahami. | DEV09_document_types.png; DEV31_modal_survives_reload.png |
| 35 | `/workspace/settings/legal` | P1 | Metadata perusahaan, izin dan bank terlalu panjang; kelompokkan identity/license/bank/history dan buat anchor section. | DEV10_Bank_metadata.png; DEV30_Company_Profile.png; DEV9913_Admin_History.png |
| 36 | `/workspace/compliance/screenings` | P0 | Filter screening dan hasil, konteks risiko dan keputusan harus terpisah; utamakan antrean, pisahkan action destructive. | compliance-02_Kepatuhan.png; dev9912-screening-context.png |
| 37 | `/workspace/compliance/watchlist` | P0 | Periksa density tabel watchlist, label data simulasi, import/refresh dan aksi record; warning tidak hanya warna. | - |
| 38 | `/workspace/compliance/cases` | P0 | Periksa prioritas case, umur, status dan CTA; pisahkan daftar, konteks dan hasil investigasi. | - |
| 39 | `/workspace/compliance/rules` | P0 | Periksa aturan, threshold dan pembatasan simulasi; pertahankan peringatan, beda read-only dan editable. | - |
| 40 | `/workspace/rates/board` | P1 | Papan kurs gelap mendominasi; pastikan hierarki buy/sell, angka tabular dan spacing per mata uang; cek board vs tabel. | DEV06_rate_board.png |
| 41 | `/workspace/journal/archives` | P1 | Periksa metadata arsip dan pemisahan dari jurnal aktif; filter/pagination konsisten, tidak campur aksi restore dan ekspor. | DEV30_Archive_Metadata.png (konteks detail, bukan daftar) |
| 42 | `/workspace/exchange/draft/[id]/nasabah` | P0 | Cari nasabah, buat baru, daftar dan pilihan aktif harus jelas; ringkasan samping tidak menekan tabel; jaga CTA lanjut. | DEV9934_wizard_picker_recovery.png; DEV33_Wizard_Stock_Advisory.png |
| 43 | `/workspace/exchange/draft/[id]/rincian-valas` | P0 | Editor pecahan dan jumlah berpotensi tidak seimbang dengan tombol hapus dan subtotal; grid row 12–16 px, total dekat input, footer jelas. | DEV9915_wizard_refresh.png |
| 44 | `/workspace/exchange/draft/[id]/pembayaran` | P0 | Metode pembayaran, nominal, tambah/hapus dan selisih harus terkelompok; total berbeda dari peringatan; cegah tombol orphan. | DEV32_BNS_reopened_payment.png; DEV52_Allocation_Advisory.png |
| 45 | `/workspace/exchange/draft/[id]/informasi-dokumen` | P0 | Kelompokkan informasi, underlying, dokumen, pihak terkait dan warning; label/helper/error konsisten; hindari form terlalu panjang. | DEV999_underlying_checklist.png; DEV9911_underlying_preview.png (bukti konteks, perlu capture step) |
| 46 | `/workspace/exchange/draft/[id]/konfirmasi` | P0 | Konfirmasi panjang: pastikan nasabah, line, pembayaran dan dokumen mudah dibaca; CTA final berbeda dari simpan/keluar. | DEV993_BNB_recovered.png; DEV993_BNS_recovered.png |
| 47 | `/workspace/journal/[id]/detail` | P0 | Halaman detail sangat panjang; buat anchor section, ringkasan status dan aksi di atas, jangan duplikasi metadata; pastikan ringkasan sticky tidak menutup konten. | BNB_submitted.png; DEV09_transaction_drawer.png |
| 48 | `/workspace/journal/[id]/invoice` | P1 | Periksa nota layar: metadata, nominal, aksi cetak/unduh; pastikan format print tidak berubah. Bukti template saja bukan invoice runtime. | - |
| 49 | `/workspace/review/[id]/detail` | P0 | Detail review sangat panjang; konteks keputusan di atas, pisah pemeriksaan keuangan, dokumen dan riwayat; aksi akhir jelas. | BNB_financial_review.png; BETARC111_review_compliance_context.png |
| 50 | `/workspace/review/[id]/invoice` | P1 | Periksa nota dari origin review, breadcrumb kembali ke antrean; tata letak identik dengan nota jurnal kecuali konteks kembali. | - |
| 51 | `/workspace/customers/[id]/kyc` | P0 | Profil KYC sangat panjang; kelompok identitas, status, bukti, riwayat perubahan, form dan aksi; ringkasan identitas di atas. | DEV73_KYC_Withdraw.png; DEV74_KYC_history.png |
| 52 | `/workspace/customers/[id]/identity` | P0 | Kelompokkan biodata dan dokumen; beri heading konsisten, 24 px antar section; data panjang bisa wrap dan tidak menabrak tombol. | DEV10_Document_attachment.png (konteks profil, verifikasi tab identitas) |
| 53 | `/workspace/customers/[id]/history` | P1 | Filter histori, hasil dan pagination sudah terbagi; konsisten label tanggal, reset dan CTA, periksa kolom lebar. | DEV88_Customer_History_Filter.png |
| 54 | `/workspace/imports/batch/[id]` | P1 | Pisah metadata batch, status, preview dan tindakan commit; tampilkan error per row dan ringkasan jumlah. | Import_CSV_preview.png; Import_CSV_committed.png |
| 55 | `/workspace/reports/[reportCode]` | P0 | Per jenis report: pisahkan filter, hasil, drilldown, export/snapshot; LKU editor panjang perlu section subtotal dan action; sticky header bila aman. | DEV81_wide_report.png; DEV70_denomination_drilldown.png; BETA2_LKU_annual.png |
| 56 | `/workspace/reports/snapshot/[id]` | P1 | Periksa snapshot immutable, periode, waktu snapshot, filter asal dan ekspor; bedakan dari preview live. | DEV10_Report_XLSX.png (konteks laporan, perlu capture snapshot) |
| 57 | `/workspace/kyc-review/request/[id]` | P0 | Detail request: komparasi perubahan sebelum/sesudah, bukti dan keputusan; footer aman pada layar sempit. | KYC_profile_review.png (modal konteks, perlu capture route) |
| 58 | `/workspace/compliance/screenings/[id]` | P0 | Konteks screening: data, risiko, riwayat, alasan keputusan; pastikan area aksi tidak tertutup dan label risiko eksplisit. | dev9912-screening-context.png (modal konteks) |
| 59 | `/workspace/compliance/cases/[id]` | P0 | Detail case AML: chronology, bukti, status dan tindakan; spacing antar event; perlu capture langsung. | - |

## Surface di luar registry
- Login/MFA/recovery (`workspace-editors.jsx`, `mfa-security.jsx`): ukur jarak label, input, error, tombol, bantuan; screenshot `DEV9981_login_validation.png` tersedia, belum audit detail.
- Shell/global: sidebar expanded/collapsed, menu pencarian, account footer, breadcrumb, scope, feedback, idle/session expired, route not found, toast, navigation guard. Cek 1366×768 dan sidebar kecil; footer tetap terjangkau.
- Modal/drawer: editor transaksi, master, nasabah, KYC, import, rate bulk, stock bulk, cash chain, reconciliation, feedback; cek overlay, header, focus return, close, scroll body, footer, error.
- Report code dinamis, 5 role, tenant berbeda, dua arah BNB/BNS, seluruh state transaksi tidak sama dengan 59 pola route; buat fixture per variasi dan cek secara terpisah.

## Kontrak spacing yang diusulkan
| Hubungan | Desktop | Mobile |
|---|---:|---:|
| Page gutter | 24–32 px | 16 px |
| Antar section besar | 24–32 px | 20–24 px |
| Antar panel satu kelompok | 16–24 px | 16 px |
| Panel padding | 20–24 px | 16 px |
| Heading ke deskripsi | 4–6 px | 4–6 px |
| Header panel ke isi | 16 px | 12–16 px |
| Label ke kontrol | 6 px | 6 px |
| Kontrol ke helper/error | 4–6 px | 4–6 px |
| Field ke field | 16 px | 12–16 px |
| Grup form ke grup berikut | 24 px | 20–24 px |
| Tombol bersebelahan | 8 px | 8–12 px |
| Footer aksi dari isi | 16–24 px | 16 px |
| Table cell padding | 10–12 px vertikal / 12–16 horizontal | 8–12 px vertikal |
| Modal padding / kelompok field | 24 / 16 px | 16 / 12–16 px |
| Input/tombol utama | 40–44 px (44 untuk input umum) | 44 px target |
| Select chevron inset | 12–16 px; teks tidak overlap | sama |

Nilai adalah target yang diusulkan, bukan aturan WCAG universal; table compact dan border 1 px antar KPI diperbolehkan jika sengaja dan konsisten. Gunakan token 4/6/8/12/16/20/24/32/40/48.

## Checklist penerimaan visual per route & state
1. Ukur computed style pada 1366×768, 1440×900, 1680×1050, 1024×768, 390×844; zoom 200%.
2. Rekam bounding boxes panel, heading, filter, field, control, helper/error, table, actions, sidebar, modal; bandingkan gap sibling pada flow yang sama (bukan inner gap vs outer gap). Toleransi 2 px; pengecualian tercatat.
3. Periksa negative gap/overlap, alignment sumbu kiri/kanan, wrapping label/error, CTA tidak orphan, clipped text, focus ring, overflow page; tabel lebar boleh scroll dalam container.
4. Loading, kosong, data banyak, error field, error server, disabled, long values, currency precision, pagination, filters aktif/reset, keyboard, focus/return, mobile; tes bukan hanya happy path.
5. Pertahankan klik seluruh header untuk sort; required *, error field dan summary; default list menampilkan seluruh data yang diizinkan; select caret inset; tombol unduh template dan checkbox satu kelompok; route refresh-safe; status simulasi jelas.
6. Screenshot baseline dan revisi pada dataset sama; log route, role, viewport, data/state, before/after, gap aktual dan hasil; 0 overlap/clip yang tidak disengaja, 0 page overflow, tidak ada perubahan perhitungan/hak akses.
7. Jalankan regression test sebelum menyatukan branch UX ke kandidat beta; hasil historis tidak otomatis berlaku pada branch baru.

## Urutan implementasi
1. UX 0.1: token dan shared primitives; shell; audit CSS cascade, jangan langsung menghapus override.
2. UX 0.2: teller + transaksi BNB/BNS 5 step, jurnal, review, kas.
3. UX 0.3: nasabah/KYC, screening, stok, kurs, import.
4. UX 0.4: laporan, monitoring, admin, akuntansi, bantuan, login dan seluruh state.
5. UX 0.5: visual regression dan checklist per route; integrasi hanya setelah QA.
