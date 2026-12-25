# VALORA BETA — checklist acceptance build 0.99.137

188 langkah / 750 instruksi dari ekstraksi manual yang tersimpan, bukan pembacaan ulang PDF asli. Semua referensi file sudah dicek keberadaannya pada source build ini; ini tidak membuktikan isi maupun kesetaraan workflow. Seluruh acceptance tetap NOT_RUN. Gunakan data sintetis. 33 langkah dengan historical_status POLICY_BLOCKED hanya dapat disetujui sebagai APPROVED_SIM_LIMIT; lainnya PASS atau APPROVED_ALTERNATIVE berdasarkan bukti aktual. Jangan menandai lulus tanpa pengujian. UAT 218 skenario terpisah di docs/UAT_EXECUTION_DEV_0.99.csv.

## Ringkasan

- 188 langkah, 750 instruksi.
- 188/188 langkah memiliki rujukan file yang dapat ditemukan; 6 rujukan berlabel/simbol lama dinormalisasi pada RC124; RC125 menambah anchor dashboard; RC126 menambah anchor watchlist; RC127 menambah anchor ringkasan jurnal dan detail transaksi; RC128 menambah anchor konteks nasabah dan compliance; RC129 menambah anchor laporan Semua Transaksi; RC130 memperbaiki metadata versi dan release gate; RC131 memperkuat preflight sintetis; RC132 memperbaiki histori wizard dan perhatian eskalasi manual; RC133 memperkuat info stok dan pemulihan penolakan submit; RC134 memperbaiki atomic rejection dan cancellation; RC135 memperketat binding KYC, kurs tunggal dan konfirmasi screening; RC136 memperketat validasi laporan dan monitoring; RC137 memperbaiki profil dashboard dan validasi katalog dokumen.
- 0/188 acceptance aktual; 103 langkah tetap PARTIAL_STEP_REVIEW.
- Rujukan browser historis pada CSV bersifat domain-level, bukan bukti build 0.99.137.

## 01-005 — Login ke Aplikasi SINTA
Modul: Akses awal | Halaman: 5 | Triase: IMPROVED_SIM_RUNTIME | Acceptance: NOT_RUN

1. Akses halaman login Buka browser, lalu akses : https://sintaku.id/.
2. Isi Nama Pengguna Masukkan username akun Admin KUPVA BB pada field Nama Pengguna.
3. Isi Kata Sandi Masukkan kata sandi akun pada field Kata Sandi.
4. Masuk ke aplikasi Klik Masuk untuk melanjutkan dan mengakses aplikasi SINTA.

Source: src/auth.mjs; src/session-binding9968.mjs; app/components/workspace-editors.jsx
Catatan: Login, session expiry, MFA, recovery runtime baseline available. Beta onboarding still needs acceptance.
Status policy historis: PARTIAL

## 02-007 — Buka Menu Akun KUPVA BB
Modul: Akun KUPVA BB | Halaman: 7 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun yang digunakan memiliki hak akses Admin KUPVA BB.
2. Pilih menu Akun KUPVA BB Pada panel navigasi, buka Data Master lalu pilih Akun KUPVA BB.
3. Tinjau kelompok user Halaman menampilkan kelompok Admin Pusat, Approval, dan Operator beserta status akun.
4. Gunakan aksi akun Gunakan tombol +Tambah user atau ikon aksi pada setiap akun sesuai kebutuhan pengelolaan user.

Source: app/components/operations.jsx; src/operations.mjs; src/password-editor9995.mjs; src/account-contact9996.mjs; app/components/operations.jsx
Catatan: DEV96: optional synthetic email and DEMO phone reference create/edit/clear, versioned account profile, scoped read and redacted audit; local tests passed. VALORA roles differ; protected Admin and required actual-contact policy remain pending; browser acceptance NOT_RUN.
Status policy historis: PARTIAL

## 02-008 — Ganti Password Admin Pusat
Modul: Akun KUPVA BB | Halaman: 8 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Buka dialog ganti password Klik ikon kunci pada akun Admin Pusat yang akan diperbarui.
2. Isi Password baru Masukkan password baru atau klik Generate untuk membuat password secara otomatis.
3. Isi Konfirmasi Masukkan ulang password baru pada field Konfirmasi.
4. Simpan password baru Klik Ganti password untuk menerapkan perubahan.

Source: app/components/operations.jsx; src/operations.mjs; src/password-editor9995.mjs
Catatan: Generate and confirmation implemented in DEV95 self-change; cannot reset protected Admin from another account. New UI unverified.
Status policy historis: PARTIAL

## 02-009 — Tambah User Operator
Modul: Akun KUPVA BB | Halaman: 9 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Buka form assign Operator Klik Tambah user pada panel Operator.
2. Tentukan cara assign user Pilih Pilih yang sudah ada untuk akun tersedia atau Buat baru untuk membuat akun baru.
3. Lengkapi data user Isi Username, Nama, Email, No. HP, Password, dan Konfirmasi. Gunakan Generate password bila diperlukan.
4. Simpan user Operator Klik Simpan untuk menambahkan user sebagai Operator.

Source: app/components/operations.jsx; src/operations.mjs; src/password-editor9995.mjs; src/account-contact9996.mjs; app/components/operations.jsx
Catatan: DEV96: optional synthetic email and DEMO phone reference create/edit/clear, versioned account profile, scoped read and redacted audit; local tests passed. VALORA roles differ; protected Admin and required actual-contact policy remain pending; browser acceptance NOT_RUN.
Status policy historis: PARTIAL

## 02-010 — Tambah User Approval
Modul: Akun KUPVA BB | Halaman: 10 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Buka form assign Approval Klik Tambah user pada panel Approval.
2. Tentukan cara assign user Pilih Pilih yang sudah ada untuk akun tersedia atau Buat baru untuk membuat akun baru.
3. Lengkapi data user Isi Username, Nama, Email, No. HP, Password, dan Konfirmasi. Gunakan Generate password bila diperlukan.
4. Simpan user Approval Klik Simpan untuk menambahkan user sebagai Approval.

Source: app/components/operations.jsx; src/operations.mjs; src/password-editor9995.mjs; src/account-contact9996.mjs; app/components/operations.jsx
Catatan: DEV96: optional synthetic email and DEMO phone reference create/edit/clear, versioned account profile, scoped read and redacted audit; local tests passed. VALORA roles differ; protected Admin and required actual-contact policy remain pending; browser acceptance NOT_RUN.
Status policy historis: PARTIAL

## 03-012 — Buka Menu Profil KUPVA BB
Modul: Profil KUPVA BB | Halaman: 12 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun yang digunakan memiliki hak akses Admin KUPVA BB.
2. Pilih menu Profil KUPVA BB Pada panel navigasi, buka Data Master lalu pilih Profil KUPVA BB.
3. Tinjau informasi profil Halaman menampilkan identitas KUPVA BB, kontak, wilayah, informasi perizinan, rekening bank, dan lokasi.
4. Buka pengubahan profil Klik Edit profil untuk memperbarui data KUPVA BB sesuai kebutuhan.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs; tests/beta-p2-freeze137.test.mjs; src/dashboard-admin125.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic profile, coordinates and history; no legal map verification.
Status policy historis: PARTIAL

RC137: RC137 dashboard reads canonical nested company_profile, keeps legacy flat fallback and central scope. Runtime acceptance pending.

## 03-013 — Edit Data Profil Utama
Modul: Profil KUPVA BB | Halaman: 13 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka form Edit profil Klik Edit profil pada halaman Profil KUPVA BB untuk membuka form perubahan data.
2. Periksa identitas KUPVA BB Periksa Nama KUPVA, Kode KUPVA, Kode LKPBU, Status, dan Pengawas (KPw).
3. Lengkapi alamat dan kontak Isi Provinsi, Kabupaten/Kota, Alamat Lengkap, Telepon, Email, dan Website.
4. Atur koordinat lokasi Isi Latitude dan Longitude atau gunakan tombol Map untuk menentukan titik lokasi.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs; tests/beta-p2-freeze137.test.mjs; src/dashboard-admin125.mjs; src/admin-preflight9913.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic profile, coordinates and history; no legal map verification.
Status policy historis: PARTIAL

RC137: RC137 contact preflight rejects malformed types; dashboard now reflects saved profile. Runtime acceptance pending.

## 03-014 — Lengkapi Data Perizinan
Modul: Profil KUPVA BB | Halaman: 14 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Isi data permohonan Lengkapi No. surat permohonan dan Tgl. permohonan sesuai dokumen yang berlaku.
2. Lengkapi data legalitas Isi No. logo QR, No. KPMiU, serta Tgl. KPMiU.
3. Isi informasi izin Lengkapi No. surat izin, Tgl. surat izin, No. izin nasional, Tgl. operasi, dan Tgl. batas izin.
4. Lanjut ke rekening bank Setelah data perizinan lengkap, lanjutkan ke bagian Rekening bank di bagian bawah form.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic bank/legal records, versioning and scope; no official verification.
Status policy historis: PARTIAL

## 03-015 — Tambah Rekening Bank
Modul: Profil KUPVA BB | Halaman: 15 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka bagian Rekening bank Scroll form Edit profil hingga bagian Rekening bank ditampilkan.
2. Klik Tambah rekening Klik + Tambah rekening untuk menampilkan isian rekening baru.
3. Siapkan data rekening Siapkan data bank, nomor rekening, nama pemilik rekening, dan metode penggunaan rekening.
4. Lanjutkan pengisian rekening Isi data rekening yang ditambahkan sebelum menyimpan perubahan profil.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic bank/legal records, versioning and scope; no official verification. RC115 bank reference search/status count and dual-usage inclusive filtering; existing synthetic single-record add/edit retained. No real bank connection or grouped profile save. Runtime acceptance pending.
Status policy historis: PARTIAL

## 03-016 — Isi Data Rekening Bank
Modul: Profil KUPVA BB | Halaman: 16 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih bank Klik field Pilih bank lalu pilih bank dari daftar yang tersedia.
2. Isi data rekening Masukkan Nomor rekening dan Atas nama sesuai rekening yang digunakan KUPVA BB.
3. Tentukan metode penggunaan Centang Transfer dan/atau QRIS sesuai fungsi rekening pada transaksi jual/beli.
4. Simpan perubahan profil Klik Simpan untuk menyimpan rekening bank beserta perubahan data profil.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic bank/legal records, versioning and scope; no official verification. RC115 bank filter Transfer and QRIS include BOTH records, exact BOTH filter preserved. Local helper tests passed; existing synthetic metadata only.
Status policy historis: PARTIAL

## 03-017 — Tinjau Lokasi KUPVA BB
Modul: Profil KUPVA BB | Halaman: 17 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka bagian Lokasi Pada halaman Profil KUPVA BB, scroll hingga bagian Lokasi ditampilkan.
2. Tinjau titik koordinat Periksa Latitude dan Longitude kantor atau lokasi operasional KUPVA BB.
3. Periksa tampilan peta Pastikan penanda pada peta sesuai dengan titik lokasi KUPVA BB.
4. Ubah lokasi bila diperlukan Klik Ubah lokasi jika titik koordinat perlu diperbarui.

Source: app/components/product10.jsx; src/admin-history82.mjs; src/admin-read9944.mjs
Catatan: Verify all profile/address/license/bank fields; legal map and real verification not approved. Historical step-specific note: Synthetic profile, coordinates and history; no legal map verification.
Status policy historis: PARTIAL

## 04-019 — Buka Menu Data Nasabah
Modul: Data nasabah | Halaman: 19 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun menggunakan role Admin KUPVA BB.
2. Pilih menu Data Nasabah Pada panel navigasi, buka Data Master lalu pilih Data Nasabah.
3. Tinjau daftar nasabah Periksa identitas, CIF, jenis, pekerjaan, kontak, risk, PEP, aktivitas, dan aksi.
4. Gunakan fitur pengelolaan Gunakan Cari, Filter, Tambah Nasabah, Ringkasan, Gabungkan, Import, atau Excel.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/customer-monitor109.mjs; src/sql-read20.mjs; tests/beta-customer-monitor109.test.mjs
Catatan: RC109 optional scoped monitoring column adds synthetic screening, last decided risk and PEP. Occupation/contact/activity not added to directory; full identity layout remains partial. Previous finding: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Scoped CIF directory and summary; KYC history/expiry advisory only.
Status policy historis: PARTIAL

## 04-020 — Tinjau Ringkasan Nasabah
Modul: Data nasabah | Halaman: 20 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih nasabah Pilih nasabah yang akan ditinjau pada daftar.
2. Buka ringkasan nasabah Buka Ringkasan Nasabah untuk menampilkan detail pada panel kanan.
3. Periksa identitas dan checklist Periksa identitas, CIF, kontak, alamat, checklist, dan status dokumen.
4. Gunakan aksi lanjutan Klik Ubah atau Gabungkan sesuai kebutuhan.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Scoped CIF directory and summary; KYC history/expiry advisory only. | RC135 KYC summary binds profile, request and document to tenant, branch and CIF; local corruption/collision tests.
Status policy historis: PARTIAL

## 04-021 — Ubah Data Profil Nasabah
Modul: Data nasabah | Halaman: 21 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka form Ubah Data Nasabah Klik Ubah pada panel Ringkasan Nasabah.
2. Periksa jenis dan identitas Periksa CIF, Jenis, Kewarganegaraan, serta data identitas.
3. Lengkapi data pribadi Lengkapi nama, tempat/tanggal lahir, jenis kelamin, dan pekerjaan.
4. Lanjutkan ke bagian bawah form Scroll untuk melanjutkan ke wilayah, telepon, dan alamat.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified. | RC135 KYC request and approval bind profile and customer to record branch; invalid cross-branch references rejected before mutation.
Status policy historis: PARTIAL

## 04-022 — Lengkapi Kontak dan Alamat Nasabah
Modul: Data nasabah | Halaman: 22 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tentukan pekerjaan Pilih Pekerjaan sesuai data nasabah.
2. Isi detail pekerjaan Isi Sebutkan pekerjaan bila diperlukan.
3. Lengkapi wilayah dan kontak Pilih Wilayah lalu isi Telepon dan Alamat.
4. Simpan perubahan Klik Simpan untuk menyimpan perubahan.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified. | RC135 exact branch binding also applies to profile reads and changes; contact/address policy unchanged.
Status policy historis: PARTIAL

## 04-023 — Buka Penggabungan Nasabah
Modul: Data nasabah | Halaman: 23 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Gabungkan Klik Gabungkan pada halaman Data Nasabah.
2. Tentukan Target Pilih Target yang akan dipertahankan.
3. Pilih Sumber Pilih Sumber yang akan digabung lalu diarsipkan.
4. Lanjutkan perbandingan Lanjutkan untuk melihat perbandingan identitas.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Compare and archive source, preserve transaction references; not identity merge. | RC135 merge pending check scoped to tenant and branch; other tenant with colliding CIF record ID cannot block request.
Status policy historis: PARTIAL

## 04-024 — Bandingkan dan Gabungkan Nasabah
Modul: Data nasabah | Halaman: 24 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau perbandingan identitas Bandingkan nilai pada kolom Target dan Sumber.
2. Pilih nilai yang digunakan Centang nilai yang akan dipakai pada Target.
3. Periksa data yang ikut digabung Periksa transaksi, dokumen, screening, dan data terkait yang ikut digabung.
4. Konfirmasi penggabungan Klik Gabungkan setelah data sesuai.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/product09.mjs; app/components/compliance.jsx; tests/beta-customer-completion110.test.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: RC110 expanded read-only comparison of approved metadata (contact, address, birth place, gender, postal code, identity expiry); retains archive-source maker-checker, fingerprint and history policy. Field choice/source-to-target copying remains open; no automatic KYC mutation. | RC112 explicit source-field choices for approved contact/address/region/occupation/postal code; archive maker-checker creates separate pending target KYC request, ordinary independent approval required. Identity and historical refs preserved; no arbitrary field transfer. Browser/PG acceptance pending. | RC135 merge approval scopes source dependencies and preview to actual branch; independent approval and historical reference policy unchanged.
Status policy historis: PARTIAL

## 04-025 — Filter Data Nasabah
Modul: Data nasabah | Halaman: 25 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Data Nasabah.
2. Pilih parameter utama Pilih jenis nasabah, screening, risk, PEP, verifikasi, dan kelayakan.
3. Atur parameter tambahan Tambahkan pekerjaan, negara, tanggal lahir, atau tanggal daftar bila perlu.
4. Tinjau hasil filter Tinjau daftar nasabah sesuai filter.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/customer-monitor109.mjs; src/sql-read20.mjs; tests/beta-customer-monitor109.test.mjs; src/customer16.mjs; src/product09.mjs; app/components/customer-workspace.jsx; app/components/compliance.jsx; tests/beta-customer-completion110.test.mjs
Catatan: RC110 eligibility filter reflects actual operational selection rule (active CIF selectable vs archived CIF blocked), not regulatory or compliance eligibility. Combined directory filters/export, private URL, SQL fallback locally tested; browser/PG acceptance pending.
Status policy historis: PARTIAL

## 04-026 — Tambah Nasabah Baru
Modul: Data nasabah | Halaman: 26 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Registrasi Nasabah Baru Klik + Tambah Nasabah.
2. Pilih jenis nasabah Pilih Perorangan, Badan usaha, KUPVA, Bank, atau Yayasan.
3. Isi identitas dasar Isi nama, kewarganegaraan, serta identitas nasabah.
4. Lengkapi data pribadi Lengkapi tempat/tanggal lahir, jenis kelamin, dan pekerjaan.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified.
Status policy historis: PARTIAL

## 04-027 — Lengkapi Data Nasabah Baru
Modul: Data nasabah | Halaman: 27 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih wilayah Pilih Wilayah sesuai lokasi nasabah.
2. Isi nomor telepon Masukkan Telepon sebagai informasi kontak.
3. Lengkapi alamat Isi Alamat nasabah secara lengkap.
4. Simpan nasabah Klik Simpan untuk menyelesaikan registrasi.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified. | RC135 exact binding applies to new KYC requests and independent review; actual operator field acceptance pending.
Status policy historis: PARTIAL

## 04-028 — Tampilkan Ringkasan Data Nasabah
Modul: Data nasabah | Halaman: 28 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Tampilkan ringkasan Klik Tampilkan ringkasan pada toolbar.
2. Tinjau Total Nasabah Periksa Total Nasabah dan Nasabah Aktif.
3. Periksa indikator monitoring Tinjau Perlu Review, High Risk, dan Dokumen belum lengkap.
4. Sembunyikan ringkasan Klik Sembunyikan ringkasan bila sudah selesai.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/customer-monitor109.mjs; src/sql-read20.mjs; tests/beta-customer-monitor109.test.mjs
Catatan: RC109 opt-in monitoring summary and hide action: active CIF, pending screening, high risk, documents requiring review (no records or not all verified). Scope is applied filtered set; not legal document checklist or screening outcome. Browser pending. Previous finding: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Scoped CIF directory and summary; KYC history/expiry advisory only.
Status policy historis: PARTIAL

## 04-029 — Unduh dan Siapkan Template Import
Modul: Data nasabah | Halaman: 29 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Unduh template Klik Unduh template pada halaman Data Nasabah.
2. Buka sheet Petunjuk Buka file Excel lalu pelajari sheet Petunjuk dan referensi master.
3. Isi data sesuai format Isi sheet Nasabah sesuai kolom wajib dan format yang ditentukan.
4. Siapkan file untuk Import Simpan file lalu kembali ke aplikasi untuk proses Import.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs
Catatan: CIF and KYC operational; merge preserves historical refs via archive, not destructive identity merge; compare exact field list, document types and export. Historical step-specific note: Synthetic CIF file import limits; template layout still requires manual inspection.
Status policy historis: PARTIAL

## 04-030 — Ekspor Data Nasabah ke Excel
Modul: Data nasabah | Halaman: 30 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Excel Klik Excel pada halaman Data Nasabah.
2. Tunggu file selesai dibuat Tunggu hingga file selesai dibuat dan diunduh.
3. Buka hasil ekspor Buka file Excel hasil ekspor lalu pilih sheet Nasabah.
4. Periksa data nasabah Periksa kolom, jumlah baris, identitas, kontak, dan alamat.

Source: app/components/customer-workspace.jsx; app/components/customer-import.jsx; src/customer16.mjs; src/related-parties9914.mjs; src/customer-monitor109.mjs; src/sql-read20.mjs; tests/beta-customer-monitor109.test.mjs; src/customer16.mjs; src/product09.mjs; app/components/customer-workspace.jsx; app/components/compliance.jsx; tests/beta-customer-completion110.test.mjs
Catatan: RC110 opt-in PROFILE_DEMO XLSX export adds approved nationality, occupation, region, synthetic contact/address, postal code, birth date/place, gender and profile status. Raw identity references, pending profile and case notes excluded; basic five-column mode retained. All rows simulation-marked; actual SINTA workbook schema and runtime acceptance remain open.
Status policy historis: PARTIAL

## 05-032 — Buka Menu Kurs Valas
Modul: Kurs valas | Halaman: 32 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun menggunakan role Admin KUPVA BB.
2. Pilih menu Kurs Valas Pada panel navigasi, buka Operasional lalu pilih Kurs Valas.
3. Tinjau daftar mata uang Periksa harga beli, harga jual, kurs BI, spread, pecahan, pembaruan, status, dan aksi.
4. Gunakan fitur pengelolaan Gunakan pencarian, Kurs Favorit, Filter, detail, atau aksi edit sesuai kebutuhan.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Scoped rates and currency filter; legal exchange rate reference not verified.
Status policy historis: PARTIAL

## 05-033 — Tandai Mata Uang Favorit
Modul: Kurs valas | Halaman: 33 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih mata uang Tentukan mata uang yang akan ditandai sebagai favorit pada daftar Kurs Valas.
2. Klik ikon bintang Klik ikon bintang pada kolom Favorit di baris mata uang yang dipilih.
3. Periksa tanda favorit Bintang berwarna menandakan mata uang telah masuk daftar favorit.
4. Ulangi bila diperlukan Tandai mata uang lain yang sering dipantau agar lebih mudah ditemukan.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Personal favorites; separate UI acceptance still required.
Status policy historis: AVAILABLE_SIM

## 05-034 — Tampilkan Kurs Favorit
Modul: Kurs valas | Halaman: 34 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Aktifkan Kurs Favorit Centang Kurs Favorit pada bagian atas halaman Kurs Valas.
2. Tinjau daftar hasil Sistem menampilkan mata uang yang telah ditandai sebagai favorit.
3. Periksa informasi kurs Tinjau harga, kurs BI, spread, pecahan, status, dan waktu pembaruan.
4. Kembali ke semua kurs Nonaktifkan Kurs Favorit untuk menampilkan seluruh mata uang kembali.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Personal favorites; separate UI acceptance still required.
Status policy historis: PARTIAL

## 05-035 — Filter Data Kurs Valas
Modul: Kurs valas | Halaman: 35 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Kurs Valas untuk membuka panel penyaringan.
2. Pilih parameter filter Pilih Mata uang, Stok, Status harga, dan Low stock sesuai kebutuhan.
3. Terapkan filter Klik Terapkan untuk menampilkan daftar kurs sesuai parameter yang dipilih.
4. Reset filter Klik Reset untuk menghapus parameter dan mengembalikan daftar awal.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Scoped rates and currency filter; legal exchange rate reference not verified.
Status policy historis: PARTIAL

## 05-036 — Tinjau Detail Pecahan Valas
Modul: Kurs valas | Halaman: 36 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka detail mata uang Klik ikon detail pada mata uang yang akan ditinjau.
2. Tinjau referensi kurs Periksa kurs referensi, jual BI, dan beli BI pada bagian atas dialog.
3. Periksa setiap pecahan Tinjau pecahan, stok lembar, harga beli, harga jual, status stok, dan pembaruan.
4. Lanjutkan pengaturan harga Klik Set harga per pecahan bila harga tiap pecahan perlu diperbarui.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Scoped rate history with old/new values; official rate source locked.
Status policy historis: PARTIAL

## 05-037 — Set Harga per Pecahan
Modul: Kurs valas | Halaman: 37 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka form Set harga Klik Set harga per pecahan dari dialog detail mata uang.
2. Isi harga cepat bila diperlukan Isi Harga beli dan Harga jual lalu terapkan ke semua pecahan.
3. Atur harga per pecahan Isi harga beli dan harga jual pada masing- masing pecahan yang akan diperbarui.
4. Simpan harga Klik Simpan untuk menerapkan perubahan harga pada pecahan yang telah diisi.

Source: app/components/rate-workspace.jsx; app/components/rate-bulk.jsx; src/rate-history9959.mjs; src/domain.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: Favorites, scoped filters, denomination detail, bulk rate update; official rate/JISDOR source not approved. Historical step-specific note: Scoped rate history with old/new values; official rate source locked. | RC135 single-rate update rejects inactive rate, unsafe version and corrupt retained amount, like bulk version/amount checks; historical unchanged-rate audit behavior retained.
Status policy historis: PARTIAL

## 06-039 — Buka Menu Stok Valas
Modul: Stok valas | Halaman: 39 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun menggunakan role Admin KUPVA BB.
2. Pilih menu Stok Valas Pada panel navigasi, buka Operasional lalu pilih Stok Valas.
3. Tinjau daftar stok Periksa mata uang, pecahan, total lembar, rincian pecahan, nilai, pembaruan, status, dan aksi.
4. Gunakan fitur pengelolaan Gunakan Cari, Filter, Unduh template, Import stok awal, Edit/Tambah Stok, atau detail sesuai kebutuhan.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Stock visibility and history; alternative stock controls.
Status policy historis: DIFFERENT_CONTROL

## 06-040 — Filter Data Stok Valas
Modul: Stok valas | Halaman: 40 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Stok Valas untuk membuka panel penyaringan.
2. Pilih mata uang Pilih Mata uang yang ingin ditampilkan atau biarkan Semua mata uang.
3. Atur status Low stock Pilih kondisi Low stock sesuai kebutuhan monitoring stok.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk mengembalikan kondisi awal.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Stock visibility and history; alternative stock controls.
Status policy historis: DIFFERENT_CONTROL

## 06-041 — Unduh dan Isi Template Stok Awal
Modul: Stok valas | Halaman: 41 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Unduh template stok awal Klik Unduh template pada halaman Stok Valas untuk memperoleh file Excel.
2. Buka file template Buka file template-import-stok-awal.xlsx menggunakan aplikasi spreadsheet.
3. Isi data stok Lengkapi Mata Uang, Pecahan, Lembar, dan Min. Lembar sesuai stok awal yang akan dimasukkan.
4. Simpan file Simpan file setelah seluruh data diperiksa dan siap untuk proses import.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Unused zero-location opening stock only, rejects overwrite.
Status policy historis: DIFFERENT_CONTROL

## 06-042 — Import Stok Awal
Modul: Stok valas | Halaman: 42 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka Import stok awal Klik Import stok awal pada halaman Stok Valas.
2. Pilih berkas Excel Klik Pilih berkas Excel lalu pilih template stok awal yang telah diisi.
3. Periksa hasil validasi Tinjau Total, Valid, Error, serta daftar mata uang, pecahan, lembar, dan minimum lembar.
4. Jalankan import Klik Import stok awal setelah seluruh baris valid dan data sudah sesuai.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Unused zero-location opening stock only, rejects overwrite.
Status policy historis: DIFFERENT_CONTROL

## 06-043 — Buka Form Tambah Stok
Modul: Stok valas | Halaman: 43 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Klik Edit/Tambah Stok Klik Edit/Tambah Stok pada halaman Stok Valas untuk membuka form pengelolaan stok.
2. Pilih jenis perubahan Pilih Tambah untuk menambah stok atau Kurangi untuk mengurangi stok.
3. Pilih mata uang Pilih mata uang yang stoknya akan diperbarui.
4. Siapkan pecahan dan jumlah Pilih pecahan, isi jumlah lembar, lalu tambahkan catatan bila diperlukan.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Scoped adjustment preserves reservations; no unrestricted stock reset.
Status policy historis: DIFFERENT_CONTROL

## 06-044 — Tambah Beberapa Pecahan Stok
Modul: Stok valas | Halaman: 44 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih mata uang Tentukan mata uang, misalnya SAR — Saudi Riyal.
2. Pilih pecahan pertama Pilih pecahan lalu isi Jumlah ditambah sesuai jumlah lembar yang akan dicatat.
3. Tambahkan baris pecahan Klik + Tambah untuk menambahkan baris pecahan lain pada transaksi stok yang sama.
4. Lengkapi dan simpan Isi seluruh pecahan yang dibutuhkan lalu klik Tambah untuk menyimpan perubahan stok.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Scoped adjustment preserves reservations; no unrestricted stock reset.
Status policy historis: DIFFERENT_CONTROL

## 06-045 — Periksa Pilihan Pecahan Tersedia
Modul: Stok valas | Halaman: 45 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka daftar pecahan Klik field Pecahan untuk melihat nominal yang masih tersedia pada mata uang terpilih.
2. Pilih pecahan tersedia Pilih salah satu nominal yang belum digunakan pada baris sebelumnya.
3. Tambah pecahan berikutnya Klik + Tambah bila masih ada pecahan lain yang ingin dimasukkan.
4. Periksa sisa pilihan Pastikan daftar pilihan hanya menampilkan pecahan yang belum ditambahkan.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Scoped adjustment preserves reservations; no unrestricted stock reset.
Status policy historis: DIFFERENT_CONTROL

## 06-046 — Tinjau Detail Stok Valas
Modul: Stok valas | Halaman: 46 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka detail mata uang Klik ikon detail pada baris mata uang yang akan ditinjau.
2. Tinjau daftar pecahan Periksa setiap Pecahan dan jumlah Lembar yang tersedia.
3. Periksa status dan nilai Tinjau Min. lembar, Nilai, Status, Last update, serta aksi per pecahan.
4. Gunakan aksi lanjutan Klik aksi edit atau Tambah stok bila stok mata uang perlu diperbarui.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Stock visibility and history; alternative stock controls.
Status policy historis: DIFFERENT_CONTROL

## 06-047 — Tambah Stok dari Detail Mata Uang
Modul: Stok valas | Halaman: 47 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Klik Tambah stok Pada dialog Detail stok, klik +Tambah stok untuk membuka form penambahan.
2. Periksa mata uang Mata uang otomatis mengikuti detail stok yang sedang dibuka.
3. Pilih pecahan dan jumlah Pilih pecahan yang tersedia lalu isi Jumlah ditambah. Gunakan + Tambah bila membutuhkan baris tambahan.
4. Simpan penambahan Klik Tambah untuk menerapkan perubahan jumlah stok pada pecahan yang dipilih.

Source: app/components/stock-bulk.jsx; app/components/stock-chain.jsx; src/stock-bulk9963.mjs; src/stock-chain9964.mjs
Catatan: Opening stock only unused zero positions, adjustments preserve reservations; verify entry/approval and physical movement alternative. Historical step-specific note: Scoped adjustment preserves reservations; no unrestricted stock reset.
Status policy historis: DIFFERENT_CONTROL

## 07-049 — Buka Menu Pengaturan
Modul: Pengaturan | Halaman: 49 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA BB Pastikan akun menggunakan role Admin KUPVA BB.
2. Pilih menu Pengaturan Pada panel navigasi, pilih menu Pengaturan untuk membuka halaman konfigurasi.
3. Tinjau tab pengaturan Halaman menyediakan tab Invoice dan Integrasi untuk pengaturan KUPVA BB.
4. Gunakan konfigurasi yang tersedia Atur format invoice, reset counter, pola nomor, pratinjau, header/footer, atau integrasi sesuai kebutuhan.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs
Catatan: Invoice preview and versioned template available. Reset/pattern editable not available; integration identifiers only, no regulator connection. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role.
Status policy historis: PARTIAL

## 07-050 — Atur Reset Counter Invoice
Modul: Pengaturan | Halaman: 50 | Triase: LOCAL_SIM_IMPLEMENTED | Acceptance: NOT_RUN

1. Buka bagian Format nomor invoice Pada tab Invoice, tinjau bagian Format nomor invoice.
2. Pilih Reset counter Klik field Reset counter untuk menampilkan pilihan periode reset.
3. Tentukan periode reset Pilih Harian, Bulanan, atau Tahunan sesuai kebutuhan penomoran invoice.
4. Lanjutkan pengaturan format Setelah periode reset dipilih, lanjutkan pengaturan pola nomor dan simpan format.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs; src/invoice-number9997.mjs; src/operations.mjs; migrations/0018_invoice_series.sql; tests/beta-invoice9997.test.mjs; src/invoice-number9997.mjs; migrations/0021_invoice_period_scope.sql; tests/beta-invoice-period105.test.mjs
Catatan: Build 0.99.105: daily/monthly/yearly WIB reset in disjoint period namespace; global issuance counter never decreases. Local tests verified rollover and policy switching; PG/browser and formal UAT pending.
Status policy historis: POLICY_BLOCKED

## 07-051 — Susun Pola Nomor Invoice
Modul: Pengaturan | Halaman: 51 | Triase: LOCAL_PARTIAL | Acceptance: NOT_RUN

1. Isi Nama template Isi Nama template untuk mengenali format invoice yang digunakan.
2. Susun Pola nomor Susun Pola nomor dengan token dan pemisah sesuai format yang diperlukan.
3. Gunakan token yang tersedia Gunakan token Kode KUPVA, Jenis TRX, Tahun, Bulan, Tanggal, dan Nomor Urut sesuai kebutuhan.
4. Periksa contoh nomor Periksa contoh nomor BNB dan BNS yang dihasilkan sebelum menyimpan format.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs; src/invoice-number9997.mjs; src/operations.mjs; migrations/0018_invoice_series.sql; tests/beta-invoice9997.test.mjs; src/invoice-number9997.mjs; migrations/0021_invoice_period_scope.sql; tests/beta-invoice-period105.test.mjs; migrations/0022_invoice_custom_pattern.sql; tests/beta-invoice-pattern106.test.mjs; src/invoice-presentation107.mjs; app/components/workspace-editors.jsx; tests/beta-invoice-presentation107.test.mjs
Catatan: Unsaved BNS/BNB examples now rendered from configured values; actual next number remains separate non-reserving preview. Pattern restrictions and official KUPVA identity remain; browser acceptance pending.
Status policy historis: POLICY_BLOCKED

## 07-052 — Atur Pratinjau Jenis Transaksi
Modul: Pengaturan | Halaman: 52 | Triase: LOCAL_SIM_IMPLEMENTED | Acceptance: NOT_RUN

1. Atur counter per jenis transaksi Aktifkan Counter terpisah per jenis transaksi bila nomor BNS dan BNB dikelola secara terpisah.
2. Pilih jenis transaksi Pada Preview untuk jenis, pilih BNS (Sell) atau BNB (Buy).
3. Jalankan Pratinjau Klik Pratinjau untuk melihat nomor invoice yang akan dihasilkan tanpa menaikkan counter.
4. Simpan format Klik Simpan format setelah hasil pratinjau dan pola nomor sudah sesuai.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs; src/invoice-number9997.mjs; migrations/0021_invoice_period_scope.sql; tests/beta-invoice-period105.test.mjs
Catatan: Build 0.99.105: shared or direction-specific counter, read-only preview for BNS/BNB and persisted policy. Local domain tests; PG/browser acceptance pending.
Status policy historis: PARTIAL

## 07-053 — Atur Header dan Footer Invoice
Modul: Pengaturan | Halaman: 53 | Triase: LOCAL_PARTIAL | Acceptance: NOT_RUN

1. Buka Header & footer Scroll pada tab Invoice hingga bagian Header & footer invoice ditampilkan.
2. Isi Header Isi Header (nama / brand) atau kosongkan untuk menggunakan nama KUPVA BB dari profil.
3. Isi Subjudul header Isi Subjudul header atau kosongkan untuk menggunakan alamat / telepon KUPVA BB.
4. Isi Footer invoice Isi Footer (ucapan / catatan) sesuai informasi yang ingin ditampilkan pada invoice.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs; src/invoice-presentation107.mjs; app/components/workspace-editors.jsx; tests/beta-invoice-presentation107.test.mjs
Catatan: Blank header and subtitle fallback to same-tenant synthetic profile; explicit text overrides; resolved presentation frozen at issue; HTML/PDF and React use frozen subtitle. Local regression passed; runtime and exact SINTA acceptance pending.
Status policy historis: AVAILABLE_SIM

## 07-054 — Atur Integrasi Pelaporan
Modul: Pengaturan | Halaman: 54 | Triase: REGULATORY_RESTRICTED | Acceptance: NOT_RUN

1. Buka tab Integrasi Klik tab Integrasi pada halaman Pengaturan.
2. Isi ID PJK SIPESAT Pada bagian SIPESAT, isi ID PJK yang digunakan untuk export Data Sipesat.
3. Isi Sandi kode pelapor LKU Pada bagian LKU, isi Sandi kode pelapor untuk kebutuhan Laporan Kegiatan Usaha.
4. Simpan masing-masing data Klik Simpan pada masing-masing bagian setelah data integrasi diisi.

Source: app/components/operations.jsx; src/invoice-number98.mjs; src/invoice-template-history80.mjs
Catatan: Integration IDs present; no automatic submission or live external credentials. RC115 separate synthetic ID PJK, LKU and goAML edits with optimistic version, audit without value, preserve sibling fields; legacy bulk endpoint validates DEMO identifiers. Local regression passed. No official IDs, integration or submission. Runtime acceptance pending.
Status policy historis: POLICY_BLOCKED

## 08-056 — Buka Menu Jenis Dokumen
Modul: Jenis dokumen | Halaman: 56 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Jenis Dokumen Buka Master Data lalu pilih Jenis Dokumen.
2. Pilih kategori dokumen Pilih Identitas (registrasi) atau Underlying (threshold).
3. Gunakan pencarian Masukkan kata kunci pada field Cari bila diperlukan.
4. Tinjau konfigurasi Periksa kode, nama, kategori, urutan, dan status dokumen.

Source: app/components/operations.jsx; src/product10.mjs; tests/beta-p2-freeze137.test.mjs; src/product09.mjs
Catatan: Synthetic catalogue add/edit/status; verify legal mapping later. Historical step-specific note: Synthetic document catalogue, scope and history; official category mapping unverified.
Status policy historis: PARTIAL

RC137: RC137 document type rejects unknown fields/control characters; prior history and tenant scope retained. Runtime acceptance pending.

## 09-058 — Buka Menu Kas Tenant
Modul: Kas tenant | Halaman: 58 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih menu Kas Tenant Buka Tenant lalu pilih Kas Tenant.
2. Tinjau saldo kas Periksa saldo kas perdagangan KUPVA BB.
3. Periksa fungsi saldo BNS menambah kas, sedangkan BNB mengurangi kas.
4. Gunakan aksi kas Pilih Setor, Tarik, atau Set saldo sesuai kebutuhan.

Source: app/components/finance.jsx; app/components/cash-chain.jsx; src/cash-chain9965.mjs
Catatan: Deposit/withdraw and variance control; no direct arbitrary balance overwrite, preserve ledger and audit. Historical step-specific note: Scoped cash history, deposit/withdrawal, variance review; no arbitrary saldo overwrite.
Status policy historis: DIFFERENT_CONTROL

## 09-059 — Setor Modal
Modul: Kas tenant | Halaman: 59 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka form Setor modal Klik + Setor pada halaman Kas Tenant.
2. Isi Jumlah Masukkan jumlah modal yang akan disetor.
3. Isi Catatan Masukkan keterangan setoran modal.
4. Simpan setoran Klik Simpan untuk menambah saldo kas tenant.

Source: app/components/finance.jsx; app/components/cash-chain.jsx; src/cash-chain9965.mjs
Catatan: Deposit/withdraw and variance control; no direct arbitrary balance overwrite, preserve ledger and audit. Historical step-specific note: Scoped cash history, deposit/withdrawal, variance review; no arbitrary saldo overwrite.
Status policy historis: DIFFERENT_CONTROL

## 09-060 — Tarik Modal
Modul: Kas tenant | Halaman: 60 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka form Tarik modal Klik Tarik pada halaman Kas Tenant.
2. Isi Jumlah Masukkan jumlah modal yang akan ditarik.
3. Isi Catatan Masukkan keterangan penarikan modal.
4. Simpan penarikan Klik Simpan untuk mengurangi saldo kas tenant.

Source: app/components/finance.jsx; app/components/cash-chain.jsx; src/cash-chain9965.mjs
Catatan: Deposit/withdraw and variance control; no direct arbitrary balance overwrite, preserve ledger and audit. Historical step-specific note: Scoped cash history, deposit/withdrawal, variance review; no arbitrary saldo overwrite.
Status policy historis: DIFFERENT_CONTROL

## 09-061 — Set Saldo Kas
Modul: Kas tenant | Halaman: 61 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka form Set saldo kas Klik Set saldo pada halaman Kas Tenant.
2. Isi Saldo target Masukkan nilai saldo kas yang akan ditetapkan.
3. Isi Catatan Tambahkan catatan penyesuaian bila diperlukan.
4. Simpan saldo Klik Simpan untuk menerapkan saldo target.

Source: app/components/finance.jsx; app/components/cash-chain.jsx; src/cash-chain9965.mjs
Catatan: Deposit/withdraw and variance control; no direct arbitrary balance overwrite, preserve ledger and audit. Historical step-specific note: Scoped cash history, deposit/withdrawal, variance review; no arbitrary saldo overwrite.
Status policy historis: DIFFERENT_CONTROL

## 10-063 — Buka Menu Daftar Watchlist
Modul: Daftar watchlist | Halaman: 63 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Daftar Watchlist Buka Compliance lalu pilih Daftar Watchlist.
2. Pilih jenis watchlist Gunakan tab DTTOT atau DPPPSPM sesuai daftar yang akan ditinjau.
3. Cari entri watchlist Masukkan nama, alias, NIK, paspor, atau kode densus pada kolom pencarian.
4. Tinjau daftar watchlist Periksa nama, subjek, kewarganegaraan, tanggal lahir, identitas, versi, dan aksi Detail.

Source: src/compliance.mjs; app/components/compliance.jsx; src/compliance-context9912.mjs; src/watchlist126.mjs; tests/beta-watchlist126.test.mjs
Catatan: RC126 list includes synthetic subject, alias, nationality, internal version and detail; search matches name, alias, branch and DEMO identity reference. Official DTTOT/DPPPSPM tabs and code densus remain unavailable. Previous finding: Synthetic watchlist and screening; verify detail/filter; no official list integration. Historical step-specific note: Synthetic watchlist and independent screening; no official screening.
Status policy historis: PARTIAL

## 10-064 — Tinjau Detail Entri Watchlist
Modul: Daftar watchlist | Halaman: 64 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Detail Klik Detail pada entri watchlist yang akan diperiksa.
2. Tinjau identitas entri Periksa nama/alias, kategori daftar, status versi, kode densus, dan kewarganegaraan.
3. Periksa informasi tambahan Tinjau tempat/tanggal lahir, alamat, identitas, serta keterangan yang tersedia.
4. Periksa sumber daftar Tinjau sumber daftar dan waktu terbit yang ditampilkan pada bagian bawah detail.

Source: src/compliance.mjs; app/components/compliance.jsx; src/compliance-context9912.mjs; src/watchlist126.mjs; tests/beta-watchlist126.test.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: RC126 read-only detail shows synthetic optional metadata, internal source, maker, creation time; missing values explicit. No official publication date, code densus, address or official identity verification. Previous finding: Synthetic watchlist and screening; verify detail/filter; no official list integration. Historical step-specific note: Synthetic watchlist and independent screening; no official screening. | RC135 screening confirmation requires one active watchlist candidate in same tenant/branch; missing, foreign, inactive or duplicate candidates fail closed. Still synthetic only.
Status policy historis: PARTIAL

## 10-065 — Filter Entri Watchlist
Modul: Daftar watchlist | Halaman: 65 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Daftar Watchlist untuk membuka panel penyaringan.
2. Atur parameter utama Pilih Subjek, Versi daftar, dan Kewarganegaraan sesuai kebutuhan.
3. Lengkapi filter tambahan Isi Tempat lahir, rentang Tanggal lahir, Jenis identitas, atau opsi nomor identitas bila diperlukan.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk menghapus seluruh parameter.

Source: src/compliance.mjs; app/components/compliance.jsx; src/compliance-context9912.mjs; src/watchlist126.mjs; tests/beta-watchlist126.test.mjs
Catatan: RC126 combined applied filters for category, branch, subject, internal version, nationality, birth place/range and identity type; search supports DEMO references; reset and invalid date range handling. Domain/client tests pass; browser acceptance pending. Previous finding: Synthetic watchlist and screening; verify detail/filter; no official list integration. Historical step-specific note: Synthetic watchlist and independent screening; no official screening.
Status policy historis: PARTIAL

## 11-067 — Buka Menu Penjualan (BNS)
Modul: Penjualan BNS | Halaman: 67 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih menu Penjualan (BNS) Buka Transaksi lalu pilih Penjualan (BNS) untuk membuat transaksi penjualan valas.
2. Mulai pencarian nasabah Masukkan nama atau nomor identitas nasabah pada bagian Pencarian Nasabah.
3. Tentukan pihak yang datang Pilih Nasabah sendiri atau Diwakilkan / kurir sesuai kondisi transaksi.
4. Lanjutkan setelah data siap Gunakan Simpan Draft bila perlu atau lanjutkan setelah nasabah dipilih dan validasi terpenuhi.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection.
Status policy historis: AVAILABLE_SIM

## 11-068 — Cari dan Pilih Nasabah
Modul: Penjualan BNS | Halaman: 68 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Cari nasabah Masukkan nama/nomor identitas lalu klik Cari dan pilih nasabah yang sesuai.
2. Tinjau identitas nasabah Periksa jenis nasabah, nama, kewarganegaraan, identitas, kontak, pekerjaan, alamat, dan wilayah.
3. Periksa validasi otomatis Tinjau Risk Profile, status DTTOT, DPPPSPM, serta kelengkapan data pada panel kanan.
4. Lanjut ke transaksi Klik Lanjut ke Transaksi setelah nasabah dan validasi telah sesuai.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection. | RC112 wizard profile dialog displays approved nationality, occupation, region, synthetic contact/address/postal code, read only; no raw identities or pending profile.
Status policy historis: AVAILABLE_SIM

## 11-069 — Tinjau Profil dan Riwayat Nasabah
Modul: Penjualan BNS | Halaman: 69 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau profil dan status Periksa Risk Profile, status DTTOT, DPPPSPM, status PEP, dan Customer Since.
2. Periksa riwayat singkat Tinjau transaksi sebelumnya pada KUPVA ini dan cabangnya.
3. Evaluasi hasil validasi Pastikan status compliance dan kelengkapan transaksi pada panel kanan dapat diterima.
4. Lanjutkan proses Klik Lanjut ke Transaksi bila tidak ada kondisi yang menghambat proses.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs; src/wizard-read9934.mjs; src/customer-history88.mjs; tests/beta-p0-history132.test.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection. | RC112 approved profile context; full screening and customer-since acceptance pending, no official clearance. | RC132: shared BNS/BNB wizard uses scoped canonical paginated customer history (newest, first 5), with business date, branch/location, accurate total, loading/error/empty states and GET retry. Out-of-order insertion, scope and cancellation tested locally. Official screening, Customer Since and UI acceptance still pending.
Status policy historis: PARTIAL

## 11-070 — Atur Kehadiran Diwakilkan / Kurir
Modul: Penjualan BNS | Halaman: 70 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih Diwakilkan / kurir Pada pilihan Yang datang, pilih Diwakilkan / kurir bila transaksi tidak dilakukan langsung oleh nasabah.
2. Cari atau registrasi penerima Cari nama/nomor identitas penerima atau klik Registrasi Penerima Baru.
3. Isi jenis perwakilan Pilih Jenis Perwakilan sesuai pihak yang mewakili nasabah.
4. Isi hubungan dengan nasabah Pilih Hubungan dengan Nasabah lalu lanjutkan setelah data penerima lengkap.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Representative synthetic registration and review; not proof of authority.
Status policy historis: AVAILABLE_SIM

## 11-071 — Tinjau Info Stok & Kurs
Modul: Penjualan BNS | Halaman: 71 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Info Stok Klik Info Stok pada bagian atas halaman transaksi.
2. Tinjau ketersediaan mata uang Periksa Total currency tersedia dan Total pecahan tersedia.
3. Periksa stok per pecahan Tinjau jumlah lembar, kurs jual, dan kurs beli setiap pecahan mata uang.
4. Tutup atau muat ulang Klik Muat ulang untuk memperbarui data atau Tutup untuk kembali ke transaksi.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs; src/wizard-stock133.mjs; tests/beta-wizard-stock133.test.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established. | RC133: stock advisory adds available denomination and total-position counts, exact arithmetic/shape validation, distinct loading/error/empty states and cancellable GET-only refresh. Local tests passed; browser acceptance pending.
Status policy historis: PARTIAL

## 11-072 — Tambah Mata Uang dan Pecahan
Modul: Penjualan BNS | Halaman: 72 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka Tambah mata uang Pada bagian transaksi valas, klik tambah mata uang untuk memilih pecahan.
2. Pilih pecahan Pilih satu atau beberapa pecahan yang tersedia sesuai kebutuhan nasabah.
3. Periksa stok Perhatikan informasi stok pada setiap pecahan sebelum menambahkannya.
4. Tambahkan ke transaksi Klik Tambah untuk memasukkan pecahan terpilih ke transaksi BNS.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established.
Status policy historis: AVAILABLE_SIM

## 11-073 — Tentukan Metode Pembayaran
Modul: Penjualan BNS | Halaman: 73 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka bagian Pembayaran Lanjutkan ke tahap pembayaran setelah mata uang dan pecahan ditentukan.
2. Atur tanggal Pastikan Tanggal transaksi sudah sesuai.
3. Pilih metode pembayaran Pilih Tunai, QRIS, Kartu Debit, Kartu Kredit, E- Wallet, atau metode lain yang tersedia.
4. Lengkapi detail metode Isi data tambahan seperti bank/rekening tujuan apabila metode yang dipilih memerlukannya.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Split payment and invalidation after line changes; actual payment not inferred.
Status policy historis: AVAILABLE_SIM

## 11-074 — Isi Sumber Dana dan Tujuan Transaksi
Modul: Penjualan BNS | Halaman: 74 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih Sumber Dana Pilih sumber dana nasabah dari daftar yang tersedia.
2. Isi keterangan bila Lainnya Jika memilih Lainnya, isi Sebutkan sumber dana secara jelas.
3. Pilih Tujuan Transaksi Pilih tujuan transaksi sesuai kebutuhan penukaran valas.
4. Lanjutkan ke invoice Klik Lanjut ke Invoice setelah informasi transaksi lengkap dan TKM tidak diperlukan.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Source/purpose metadata and save; legal verification not implied.
Status policy historis: AVAILABLE_SIM

## 11-075 — Tandai Transaksi Mencurigakan (TKM)
Modul: Penjualan BNS | Halaman: 75 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Aktifkan TKM bila diperlukan Centang Transaksi mencurigakan (TKM) jika transaksi atau nasabah dinilai mencurigakan.
2. Tinjau instruksi indikator Sistem menampilkan daftar indikator TKM yang perlu dipilih.
3. Pilih indikator yang sesuai Centang minimal satu indikator berdasarkan perilaku nasabah atau profil/transaksi.
4. Lanjutkan pemeriksaan Scroll untuk meninjau kelompok indikator lain sebelum melanjutkan ke invoice.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs; src/tkm-catalog119.mjs; app/components/exchange-wizard.jsx; tests/beta-tkm-catalog119.test.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Synthetic TKM candidate indicators only, official classification locked. | RC119: shared BNS/BNB information wizard now offers six explicit examples retained in 11-076, grouped by profile/transaction and KUPVA BB, preserves custom/legacy text and max 10. Local domain and validation tests passed; browser not run. Complete taxonomy, official rule mapping and exact workflow acceptance remain open.
Status policy historis: PARTIAL

## 11-076 — Pilih Indikator TKM
Modul: Penjualan BNS | Halaman: 76 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau indikator profil transaksi Periksa indikator seperti Ketidaksesuaian Profil, Rekening Dormant, atau Transaksi Tanpa Tujuan Ekonomi.
2. Tinjau indikator khusus KUPVA BB Periksa indikator seperti Pecahan Transaksi, Mata Uang Tidak Lazim, dan Penggunaan Banyak Nama.
3. Centang indikator relevan Pilih indikator yang paling sesuai dengan kondisi transaksi/nasabah.
4. Lanjut ke Invoice Klik Lanjut ke Invoice setelah indikator TKM terisi sesuai hasil penilaian.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs; src/tkm-catalog119.mjs; app/components/exchange-wizard.jsx; tests/beta-tkm-catalog119.test.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Synthetic TKM candidate indicators only, official classification locked. | RC119: shared BNS/BNB information wizard now offers six explicit examples retained in 11-076, grouped by profile/transaction and KUPVA BB, preserves custom/legacy text and max 10. Local domain and validation tests passed; browser not run. Complete taxonomy, official rule mapping and exact workflow acceptance remain open.
Status policy historis: PARTIAL

## 11-077 — Tinjau Invoice Penjualan
Modul: Penjualan BNS | Halaman: 77 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa identitas transaksi Tinjau nomor invoice, tanggal, tipe BNS, nama nasabah, dan alamat.
2. Periksa rincian valas Tinjau Currency, Pecahan, Lembar, Nilai Valas, Kurs, dan Subtotal setiap baris.
3. Periksa Grand Total Pastikan nilai Grand Total sesuai perhitungan transaksi.
4. Submit transaksi Klik Submit transaksi setelah seluruh informasi invoice telah diperiksa.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs; src/wizard-stock133.mjs; tests/beta-wizard-stock133.test.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity. | RC133: confirmed RATE_CHANGED/STOCK_SHORT rejection directs teller to refresh rates and edit existing lines, with explicit resubmit only; no automatic mutation retry. Local tests passed; browser acceptance pending.
Status policy historis: PARTIAL

## 11-078 — Submit Transaksi Penjualan
Modul: Penjualan BNS | Halaman: 78 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Tunggu proses penyimpanan Setelah Submit transaksi, tunggu hingga sistem menampilkan hasil transaksi.
2. Periksa nomor transaksi Pastikan nomor transaksi BNS berhasil terbentuk.
3. Periksa status Tinjau status transaksi, misalnya Approval, beserta tipe transaksi BNS (Sell).
4. Lanjutkan transaksi baru Klik Penjualan baru bila akan membuat transaksi BNS berikutnya.

Source: app/components/exchange-wizard.jsx; src/draft-payment52.mjs; src/representative74.mjs
Catatan: BNS workflow, selection, split allocation, representation, simulated TKM, invoice. Verify exact customer history, TKM indicator options and final settlement against manual. Historical step-specific note: Reservation before financial/physical movement; retry protected.
Status policy historis: AVAILABLE_SIM

## 12-080 — Pilih Nasabah untuk Transaksi Threshold
Modul: BNS threshold | Halaman: 80 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Cari nasabah Masukkan nama atau nomor identitas nasabah lalu klik Cari dan pilih data yang sesuai.
2. Tentukan pihak yang datang Pilih Nasabah sendiri atau Diwakilkan / kurir sesuai kondisi transaksi.
3. Periksa identitas dan validasi Tinjau data identitas, Risk Profile, DTTOT, DPPPSPM, serta kelengkapan transaksi.
4. Lanjut ke transaksi Klik Lanjut ke Transaksi setelah data nasabah dan hasil validasi telah sesuai.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-081 — Tinjau Profil dan Riwayat Nasabah
Modul: BNS threshold | Halaman: 81 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Tinjau Profil & Status Nasabah Periksa Risk Profile, status DTTOT, DPPPSPM, PEP, dan Customer Since.
2. Periksa riwayat singkat Tinjau transaksi BNS/BNB sebelumnya pada KUPVA BB dan cabangnya.
3. Periksa kelengkapan transaksi Pastikan data nasabah lengkap, mutakhir, dan siap untuk melanjutkan transaksi.
4. Lanjutkan proses Klik Lanjut ke Transaksi setelah profil dan riwayat nasabah selesai ditinjau.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-082 — Pilih Mata Uang dan Pecahan
Modul: BNS threshold | Halaman: 82 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Buka Tambah mata uang Klik tambah mata uang pada daftar valas untuk memilih pecahan yang akan dijual.
2. Pilih pecahan Pilih satu atau beberapa pecahan sesuai kebutuhan transaksi nasabah.
3. Periksa stok pecahan Pastikan stok setiap pecahan yang dipilih masih mencukupi.
4. Tambahkan pecahan Klik Tambah untuk memasukkan pecahan terpilih ke transaksi.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-083 — Lengkapi Nilai Transaksi dan Pembayaran
Modul: BNS threshold | Halaman: 83 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Atur jumlah valas Isi jumlah lembar atau nilai valas pada setiap mata uang dan pecahan yang dipilih.
2. Periksa indikator Threshold Pastikan label Threshold — Wajib Underlying muncul ketika transaksi terdeteksi melewati ambang sistem.
3. Lengkapi pembayaran Atur tanggal dan metode pembayaran serta detail tambahan yang diperlukan.
4. Lanjutkan informasi transaksi Klik Lanjut ke Informasi Transaksi setelah nilai dan pembayaran sudah sesuai.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-084 — Tandai Transaksi Mencurigakan (TKM)
Modul: BNS threshold | Halaman: 84 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Aktifkan TKM bila diperlukan Centang Transaksi mencurigakan (TKM) apabila transaksi atau nasabah dinilai mencurigakan.
2. Tinjau petunjuk indikator Sistem menampilkan kelompok indikator TKM yang dapat dipilih.
3. Pilih indikator perilaku Centang indikator perilaku nasabah yang relevan dengan hasil pemeriksaan.
4. Lanjutkan pemeriksaan Scroll untuk meninjau indikator profil transaksi dan indikator khusus KUPVA BB.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs; src/tkm-catalog119.mjs; app/components/exchange-wizard.jsx; tests/beta-tkm-catalog119.test.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance. | RC119: shared BNS/BNB information wizard now offers six explicit examples retained in 11-076, grouped by profile/transaction and KUPVA BB, preserves custom/legacy text and max 10. Local domain and validation tests passed; browser not run. Complete taxonomy, official rule mapping and exact workflow acceptance remain open.
Status policy historis: POLICY_BLOCKED

## 12-085 — Lengkapi Indikator TKM
Modul: BNS threshold | Halaman: 85 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Tinjau indikator profil Periksa indikator berdasarkan profil dan pola transaksi nasabah.
2. Tinjau indikator khusus KUPVA BB Periksa indikator Pecahan Transaksi, Mata Uang Tidak Lazim, atau Penggunaan Banyak Nama.
3. Pilih indikator relevan Centang indikator yang benar-benar sesuai dengan kondisi transaksi.
4. Lanjut ke dokumen pendukung Tambahkan keterangan bila diperlukan lalu klik Lanjut ke Dokumen Pendukung.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs; src/tkm-catalog119.mjs; app/components/exchange-wizard.jsx; tests/beta-tkm-catalog119.test.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance. | RC119: shared BNS/BNB information wizard now offers six explicit examples retained in 11-076, grouped by profile/transaction and KUPVA BB, preserves custom/legacy text and max 10. Local domain and validation tests passed; browser not run. Complete taxonomy, official rule mapping and exact workflow acceptance remain open.
Status policy historis: POLICY_BLOCKED

## 12-086 — Unggah Dokumen Pendukung Threshold
Modul: BNS threshold | Halaman: 86 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Tinjau dokumen wajib Periksa daftar dokumen yang diwajibkan sistem pada transaksi threshold.
2. Unggah kartu identitas Unggah Kartu Identitas (KTP/PASPOR) sesuai dokumen nasabah.
3. Unggah dokumen underlying Unggah Formulir Underlying, Surat Pernyataan, serta Invoice/Perjanjian/Dokumen lainnya.
4. Periksa ketentuan berkas Gunakan berkas PDF, JPG, atau PNG dengan ukuran maksimal sesuai ketentuan yang ditampilkan.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Transaction-bound TXT upload exists for REVIEW draft; not legally classified threshold or actual documents.
Status policy historis: POLICY_BLOCKED

## 12-087 — Pastikan Dokumen Pendukung Lengkap
Modul: BNS threshold | Halaman: 87 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Periksa indikator kelengkapan Pastikan indikator dokumen menunjukkan seluruh dokumen wajib telah tersedia.
2. Tinjau nama berkas Periksa nama file dan status Siap diunggah pada masing-masing dokumen.
3. Ganti berkas bila diperlukan Gunakan Ganti atau hapus berkas apabila dokumen yang dipilih tidak sesuai.
4. Lanjut ke Invoice Klik Lanjut ke Invoice setelah semua dokumen wajib lengkap.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-088 — Tinjau Invoice Penjualan Threshold
Modul: BNS threshold | Halaman: 88 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Periksa identitas transaksi Tinjau nomor invoice, tanggal, tipe BNS, nama nasabah, dan alamat.
2. Periksa rincian valas Tinjau mata uang, pecahan, jumlah lembar, nilai valas, kurs, dan subtotal.
3. Periksa total pembayaran Pastikan Grand Total dan nilai pembayaran sesuai dengan rincian transaksi.
4. Submit transaksi Klik Submit transaksi setelah invoice dan dokumen pendukung telah diperiksa.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 12-089 — Submit Transaksi Penjualan Threshold
Modul: BNS threshold | Halaman: 89 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Tunggu transaksi diproses Setelah Submit transaksi, tunggu hingga sistem menampilkan konfirmasi transaksi berhasil.
2. Periksa nomor transaksi Pastikan nomor transaksi BNS berhasil terbentuk.
3. Periksa status Approval Tinjau status transaksi yang menunggu approval sesuai alur transaksi threshold.
4. Lanjutkan bila diperlukan Klik Penjualan baru apabila akan membuat transaksi BNS berikutnya.

Source: app/components/exchange-wizard.jsx; app/components/underlying.jsx; src/underlying9911.mjs
Catatan: Manual REVIEW scenario and synthetic documents; no automatic legal threshold classification. Demo complete workflow separate from official policy. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 13-091 — Buka Menu Pembelian (BNB)
Modul: Pembelian BNB | Halaman: 91 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih menu Pembelian (BNB) Buka Transaksi lalu pilih Pembelian (BNB) untuk membuat transaksi pembelian valas.
2. Cari nasabah Ketik nama atau nomor identitas nasabah pada bagian Pencarian Nasabah.
3. Pilih hasil pencarian Pilih nasabah yang sesuai dari daftar hasil pencarian yang ditampilkan.
4. Tentukan pihak yang datang Pilih Nasabah sendiri atau Diwakilkan / kurir sesuai kondisi transaksi.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection.
Status policy historis: AVAILABLE_SIM

## 13-092 — Tinjau Data Identitas Nasabah
Modul: Pembelian BNB | Halaman: 92 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Periksa ringkasan nasabah Pastikan Customer ID, kategori, jenis, status, dan kehadiran nasabah sudah sesuai.
2. Tinjau data identitas Periksa nama, kewarganegaraan, identitas, kontak, pekerjaan, alamat, wilayah, dan dokumen.
3. Periksa validasi otomatis Tinjau Risk Profile, status DTTOT, DPPPSPM, serta kelengkapan transaksi pada panel kanan.
4. Lanjutkan proses Klik Lanjut ke Transaksi setelah data nasabah dan hasil validasi siap digunakan.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection.
Status policy historis: AVAILABLE_SIM

## 13-093 — Tinjau Profil dan Riwayat Nasabah
Modul: Pembelian BNB | Halaman: 93 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau profil dan status Periksa Risk Profile, status DTTOT, DPPPSPM, status PEP, dan Customer Since.
2. Periksa riwayat singkat Tinjau transaksi BNS/BNB sebelumnya pada KUPVA BB ini dan cabangnya.
3. Periksa kelengkapan transaksi Pastikan data nasabah lengkap, mutakhir, dan siap dilanjutkan.
4. Lanjut ke transaksi Klik Lanjut ke Transaksi setelah profil dan riwayat selesai ditinjau.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs; src/wizard-read9934.mjs; src/customer-history88.mjs; tests/beta-p0-history132.test.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Navigation/profile access supported; actual pre-transaction history entry still needs inspection. | RC112 same shared BNS/BNB wizard approved-profile context; scope and historical refs preserved. Runtime acceptance pending. | RC132: shared wizard history reads canonical scoped page, sorted by business date, with explicit total and branch/location. Local regression verifies private draft and cross-scope exclusions. Official screening and runtime acceptance still pending.
Status policy historis: PARTIAL

## 13-094 — Edit Data Nasabah
Modul: Pembelian BNB | Halaman: 94 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka form Edit Nasabah Klik Edit Nasabah untuk membuka form Ubah Data Nasabah.
2. Periksa data utama Tinjau CIF, jenis nasabah, nama lengkap, dan kewarganegaraan.
3. Periksa identitas Pastikan NIK, SIM, Paspor, Lainnya, NPWP, tempat lahir, dan tanggal lahir sesuai.
4. Lanjutkan ke bagian bawah Scroll form untuk memeriksa jenis kelamin, pekerjaan, wilayah, telepon, dan alamat.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified.
Status policy historis: PARTIAL

## 13-095 — Simpan Perubahan Data Nasabah
Modul: Pembelian BNB | Halaman: 95 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Lengkapi data lanjutan Periksa Jenis kelamin, Pekerjaan, Wilayah, Telepon, dan Alamat.
2. Periksa field wajib Pastikan seluruh field bertanda * serta minimal satu identitas telah terpenuhi.
3. Simpan perubahan Klik Simpan untuk menerapkan perubahan data nasabah.
4. Tinjau kembali validasi Kembali ke transaksi dan pastikan status kelengkapan nasabah telah diperbarui.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified.
Status policy historis: PARTIAL

## 13-096 — Mulai Pengisian Valas Diterima
Modul: Pembelian BNB | Halaman: 96 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Lanjut ke tahap transaksi Setelah nasabah siap, lanjutkan ke halaman Valas Diterima dari Nasabah.
2. Pilih mata uang Gunakan shortcut mata uang atau klik + Tambah mata uang untuk memulai pengisian.
3. Periksa bagian Pembayaran Pastikan tanggal transaksi dan metode pembayaran dapat diisi pada panel kanan.
4. Simpan draft bila diperlukan Klik Simpan Draft bila transaksi belum siap dilanjutkan.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established.
Status policy historis: AVAILABLE_SIM

## 13-097 — Pilih Pecahan Mata Uang
Modul: Pembelian BNB | Halaman: 97 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka Tambah mata uang Klik mata uang yang akan diterima, misalnya USD, lalu buka pemilihan pecahan.
2. Pilih pecahan Pilih satu atau beberapa pecahan valas yang diterima dari nasabah.
3. Periksa jumlah pilihan Pastikan jumlah pecahan terpilih sesuai kebutuhan transaksi.
4. Tambahkan ke transaksi Klik Tambah untuk memasukkan pecahan yang dipilih ke daftar Valas Diterima.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established.
Status policy historis: AVAILABLE_SIM

## 13-098 — Tambah Mata Uang Lain
Modul: Pembelian BNB | Halaman: 98 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Klik Tambah mata uang Gunakan + Tambah mata uang untuk menambahkan jenis valas lain.
2. Pilih mata uang Pilih mata uang dari daftar, misalnya AED — UAE Dirham.
3. Pilih pecahan Centang pecahan yang diterima dari nasabah pada mata uang tersebut.
4. Tambahkan valas Klik Tambah untuk memasukkan mata uang dan pecahan ke transaksi.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established.
Status policy historis: AVAILABLE_SIM

## 13-099 — Isi Rincian Valas Diterima
Modul: Pembelian BNB | Halaman: 99 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Tentukan grade pecahan Pilih Grade A, B, C, atau D pada setiap pecahan sesuai kondisi fisik valas.
2. Isi jumlah lembar Masukkan jumlah lembar untuk setiap pecahan yang diterima.
3. Periksa nilai dan kurs beli Tinjau Nilai Valas, Kurs beli, dan Nilai Rupiah yang dihitung untuk setiap baris.
4. Periksa total pembayaran Pastikan subtotal mata uang dan Total dibayar ke nasabah sudah sesuai.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Exact stock/rate/line inputs; manual bulk-selection parity not established.
Status policy historis: AVAILABLE_SIM

## 13-100 — Tentukan Metode Pembayaran
Modul: Pembelian BNB | Halaman: 100 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Periksa tanggal transaksi Pastikan Tanggal pada bagian Pembayaran sudah sesuai.
2. Buka pilihan Metode Klik field Metode untuk menampilkan metode pembayaran yang tersedia.
3. Pilih metode pembayaran Pilih Tunai, Transfer Bank, QRIS, Kartu Debit, Kartu Kredit, atau metode lain yang tersedia.
4. Lengkapi detail tambahan Isi informasi tambahan apabila metode yang dipilih memerlukan rekening atau data pendukung.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Split payment and invalidation after line changes; actual payment not inferred.
Status policy historis: AVAILABLE_SIM

## 13-101 — Isi Informasi Transaksi dan TKM
Modul: Pembelian BNB | Halaman: 101 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih Sumber Dana Pilih sumber dana nasabah sesuai informasi transaksi yang tersedia.
2. Pilih Tujuan Transaksi Pilih tujuan transaksi sesuai kebutuhan nasabah.
3. Aktifkan TKM bila diperlukan Centang Transaksi mencurigakan (TKM) jika transaksi atau nasabah dinilai mencurigakan.
4. Pilih indikator dan lanjutkan Centang minimal satu indikator TKM yang relevan lalu klik Lanjut ke Invoice.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs; src/tkm-catalog119.mjs; app/components/exchange-wizard.jsx; tests/beta-tkm-catalog119.test.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Synthetic TKM candidate indicators only, official classification locked. | RC119: shared BNS/BNB information wizard now offers six explicit examples retained in 11-076, grouped by profile/transaction and KUPVA BB, preserves custom/legacy text and max 10. Local domain and validation tests passed; browser not run. Complete taxonomy, official rule mapping and exact workflow acceptance remain open.
Status policy historis: PARTIAL

## 13-102 — Tinjau Invoice Pembelian
Modul: Pembelian BNB | Halaman: 102 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa identitas transaksi Tinjau nomor invoice, tanggal, tipe BNB, nama nasabah, dan alamat.
2. Periksa rincian valas Tinjau mata uang, pecahan, lembar, nilai valas, kurs, dan subtotal setiap baris.
3. Periksa Grand Total Pastikan Grand Total serta nilai pembayaran sesuai rincian transaksi.
4. Submit transaksi Klik Submit transaksi setelah seluruh informasi invoice selesai diperiksa.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs; src/wizard-stock133.mjs; tests/beta-wizard-stock133.test.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity. | RC133: confirmed RATE_CHANGED rejection directs teller to refresh rates and edit existing lines, with explicit resubmit only; no automatic mutation retry. Local tests passed; browser acceptance pending.
Status policy historis: PARTIAL

## 13-103 — Submit Transaksi Pembelian
Modul: Pembelian BNB | Halaman: 103 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Tunggu transaksi diproses Setelah Submit transaksi, tunggu hingga sistem menampilkan konfirmasi transaksi berhasil.
2. Periksa nomor transaksi Pastikan nomor transaksi BNB berhasil terbentuk.
3. Periksa status transaksi Tinjau status Selesai dan tipe BNB (Buy) pada halaman hasil transaksi.
4. Pilih aksi lanjutan Klik Cetak Invoice untuk melihat invoice atau Pembelian baru untuk membuat transaksi berikutnya.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity.
Status policy historis: AVAILABLE_SIM

## 13-104 — Cetak atau Unduh Invoice
Modul: Pembelian BNB | Halaman: 104 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Cetak Invoice Klik Cetak Invoice pada halaman transaksi berhasil.
2. Tinjau invoice Periksa identitas KUPVA BB, QR, data transaksi, rincian valas, total, dan area tanda tangan.
3. Pilih aksi dokumen Gunakan Print, Download PDF, atau Share sesuai kebutuhan.
4. Tutup pratinjau Klik Tutup setelah proses cetak atau unduh selesai.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity.
Status policy historis: PARTIAL

## 13-105 — Tinjau File PDF Invoice
Modul: Pembelian BNB | Halaman: 105 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka file PDF Buka file PDF invoice yang telah diunduh dari aplikasi.
2. Periksa identitas invoice Pastikan nomor invoice, tanggal, tipe BNB, nama nasabah, dan alamat sesuai transaksi.
3. Periksa rincian pembayaran Tinjau tabel valas, subtotal, Grand Total, dan metode pembayaran.
4. Simpan dokumen Simpan file PDF sebagai dokumen transaksi sesuai kebutuhan arsip.

Source: app/components/exchange-wizard.jsx; app/components/transaction-workspace.jsx; src/draft-payment52.mjs; src/invoice-pdf.mjs
Catatan: BNB workflow, split payments, invoice; check profile edit/return from wizard and PDF fields. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity.
Status policy historis: PARTIAL

## 14-107 — Buka Menu Import Transaksi
Modul: Import transaksi | Halaman: 107 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih menu Import Transaksi Buka Transaksi lalu pilih Import Transaksi.
2. Tinjau grid Input Massal Transaksi Periksa kolom utama pada grid transaksi massal.
3. Tambah atau hapus baris Gunakan + Tambah baris atau Hapus baris terakhir sesuai kebutuhan.
4. Pilih cara pengisian data Isi langsung pada grid atau gunakan file Excel/CSV.

Source: app/components/operations.jsx; src/import-format.mjs; src/import-security95.mjs
Catatan: Atomic preview/commit, synthetic CSV/XLSX, explicit history; compare source column template and grouping semantics. Historical step-specific note: Import drafts only with group atomicity, size bounds; no settlement.
Status policy historis: DIFFERENT_CONTROL

## 14-108 — Unduh dan Isi Template Transaksi
Modul: Import transaksi | Halaman: 108 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Unduh template transaksi Klik Unduh template pada halaman Import Transaksi.
2. Buka sheet Petunjuk Buka sheet Petunjuk dan pelajari format serta kolom wajib.
3. Isi data pada sheet Transaksi Isi sheet Transaksi sesuai data dan referensi master.
4. Simpan file import Simpan file sebelum diunggah melalui Import Excel/CSV.

Source: app/components/operations.jsx; src/import-format.mjs; src/import-security95.mjs
Catatan: Atomic preview/commit, synthetic CSV/XLSX, explicit history; compare source column template and grouping semantics. Historical step-specific note: Import drafts only with group atomicity, size bounds; no settlement.
Status policy historis: DIFFERENT_CONTROL

## 14-109 — Import Excel/CSV dan Konfirmasi
Modul: Import transaksi | Halaman: 109 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Klik Import Excel/CSV Klik Import Excel/CSV pada halaman Input Massal Transaksi.
2. Pilih file yang telah diisi Pilih file template yang telah diisi.
3. Periksa hasil pembacaan data Periksa jumlah baris valid dan data yang masuk ke grid.
4. Simpan dan konfirmasi Klik Simpan & konfirmasi, atau Nanti dari grid untuk memeriksa kembali.

Source: app/components/operations.jsx; src/import-format.mjs; src/import-security95.mjs
Catatan: Atomic preview/commit, synthetic CSV/XLSX, explicit history; compare source column template and grouping semantics. Historical step-specific note: Import drafts only with group atomicity, size bounds; no settlement.
Status policy historis: DIFFERENT_CONTROL

## 14-110 — Tinjau Hasil Konfirmasi Import
Modul: Import transaksi | Halaman: 110 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Periksa pesan validasi Periksa pesan validasi yang tampil pada grid.
2. Tinjau Hasil konfirmasi Tinjau jumlah sukses, gagal, dilewati, dan nomor resi.
3. Identifikasi baris yang dilewati Baca pesan pada baris Dilewati untuk mengetahui penyebab.
4. Perbaiki dan ulangi proses Perbaiki data lalu jalankan Validasi dan konfirmasi ulang.

Source: app/components/operations.jsx; src/import-format.mjs; src/import-security95.mjs
Catatan: Atomic preview/commit, synthetic CSV/XLSX, explicit history; compare source column template and grouping semantics. Historical step-specific note: Import drafts only with group atomicity, size bounds; no settlement.
Status policy historis: DIFFERENT_CONTROL

## 15-112 — Buka Menu Worklist Review
Modul: Worklist review | Halaman: 112 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Worklist Review Buka Transaksi lalu pilih Worklist Review untuk menampilkan transaksi yang perlu ditinjau.
2. Gunakan pencarian dan filter Cari transaksi berdasarkan resi/nasabah dan gunakan pilihan filter bila diperlukan.
3. Tinjau daftar transaksi Periksa Resi, Jenis, Nasabah, Total Rp, Kategori, Status, dan Waktu pada daftar.
4. Buka proses review Klik Review pada transaksi yang akan diperiksa lebih lanjut.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs; src/domain.mjs; tests/beta-review-integrity134.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Explicit Review action added to pending worklist; existing filters retained. Browser acceptance queued. | RC134: rejection checks payment/handover and every reserved position before mutation; cancellation uses same validated release plan. Tests cover missing, insufficient, corrupt and duplicate positions, maker-checker, replay, approval and BNB. Actual runtime acceptance pending.
Status policy historis: PARTIAL

## 15-113 — Tinjau Halaman Review Transaksi
Modul: Worklist review | Halaman: 113 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa identitas transaksi Tinjau nama nasabah, nomor resi, waktu transaksi, KUPVA BB, cabang, total IDR, kurs, dan status.
2. Tinjau History Transaksi Periksa riwayat Transaksi Dibuat dan tahap Review Transaksi pada bagian History Transaksi.
3. Isi Catatan Reviewer Masukkan catatan atau komentar reviewer pada field Catatan Reviewer bila diperlukan.
4. Periksa Catatan TKM Tinjau penandaan TKM, indikator operator, serta keterangan sebelum proses review diselesaikan.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs; src/transaction-summary127.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Transaction review context includes manual TKM and case counts. Existing final reviewer note and event history retained; separate pre-decision note not implemented. | RC127: shared review detail now exposes currency-separated volume and weighted snapshot rate; all prior review permissions unchanged. Browser acceptance pending.
Status policy historis: PARTIAL

## 15-114 — Ubah Data Transaksi
Modul: Worklist review | Halaman: 114 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka form Ubah data Klik Ubah data pada panel identitas transaksi untuk membuka form perubahan.
2. Periksa informasi transaksi Tinjau Tanggal transaksi, Sumber dana, dan Tujuan transaksi yang dapat diperbarui.
3. Buka indikator TKM Pilih tab Indikator TKM untuk meninjau indikator transaksi mencurigakan.
4. Koreksi indikator bila perlu Centang atau lepaskan indikator TKM sesuai hasil pemeriksaan reviewer.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Compliance-only manual indicator removal with mandatory reason and version checking; date/financial fields immutable; existing metadata amendment retained.
Status policy historis: PARTIAL

## 15-115 — Simpan Perubahan dan Penandaan TKM
Modul: Worklist review | Halaman: 115 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau seluruh indikator TKM Periksa indikator berdasarkan profil/transaksi dan indikator khusus KUPVA BB.
2. Isi keterangan tambahan Tambahkan catatan pada Keterangan tambahan bila diperlukan untuk memperjelas hasil koreksi.
3. Periksa Penandaan TKM Pastikan status Transaksi mencurigakan (TKM) sesuai hasil pemeriksaan.
4. Simpan perubahan Klik Simpan untuk menerapkan perubahan data dan penandaan TKM.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Selected manual flag correction retains audit history and AML case disposition. No official TKM decision.
Status policy historis: PARTIAL

## 15-116 — Tinjau Ringkasan Nasabah
Modul: Worklist review | Halaman: 116 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka profil nasabah Klik Nasabah untuk membuka informasi nasabah yang terkait dengan transaksi.
2. Periksa identitas nasabah Tinjau jenis identitas, nomor identitas, telepon, tanggal lahir, pekerjaan, wilayah, dan alamat.
3. Tinjau Ringkasan Nasabah Periksa total transaksi, total nilai transaksi, transaksi terakhir, Risk Profile, dan kategori PEP.
4. Periksa aktivitas nasabah Tinjau grafik transaksi dan daftar Transaksi Terbaru sebagai bahan review.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Scoped latest decided risk and PEP displayed in review context, pending state separate. Full customer charts/identity acceptance pending.
Status policy historis: PARTIAL

## 15-117 — Tinjau Riwayat Transaksi Nasabah
Modul: Worklist review | Halaman: 117 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka tab Transaksi Pada profil nasabah, pilih tab Transaksi untuk menampilkan riwayat transaksi.
2. Gunakan filter transaksi Atur Jenis, Status, periode tanggal, atau cari nomor resi bila diperlukan.
3. Periksa daftar transaksi Tinjau Waktu, Jenis, Total Rupiah, Sumber dana, dan Tujuan penggunaan setiap transaksi.
4. Bandingkan dengan transaksi review Gunakan riwayat tersebut untuk membantu menilai transaksi yang sedang direview.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: CIF history filters and native plan; browser and PG of new endpoint pending.
Status policy historis: PARTIAL

## 15-118 — Tinjau Invoice Transaksi
Modul: Worklist review | Halaman: 118 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Invoice Klik Invoice pada panel identitas transaksi untuk membuka pratinjau invoice.
2. Periksa identitas invoice Tinjau nomor invoice, tanggal, tipe transaksi, nama nasabah, dan alamat.
3. Periksa rincian transaksi Tinjau Currency, Pecahan, Lembar, Nilai Valas, Kurs, Subtotal, dan Grand Total.
4. Gunakan aksi dokumen bila perlu Gunakan Print, Download PDF, atau Share sesuai kebutuhan pemeriksaan.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity.
Status policy historis: PARTIAL

## 15-119 — Tinjau Data Nasabah pada Transaksi
Modul: Worklist review | Halaman: 119 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka tab Nasabah Pada detail transaksi, pilih tab Nasabah.
2. Periksa profil nasabah Tinjau nama, Risk Profile, status PEP, Customer ID, identitas, kontak, pekerjaan, dan alamat.
3. Cocokkan dengan identitas transaksi Pastikan informasi nasabah konsisten dengan data transaksi yang sedang direview.
4. Lanjutkan ke tab pemeriksaan lain Gunakan tab Dokumen, Analisis & Compliance, atau Review untuk melanjutkan peninjauan.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC111: Review context adds risk, PEP and screening with scoped data; raw identity remains masked.
Status policy historis: PARTIAL

## 15-120 — Tinjau Dokumen Underlying
Modul: Worklist review | Halaman: 120 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka tab Dokumen Pada detail transaksi, pilih tab Dokumen.
2. Periksa daftar dokumen Tinjau jumlah dokumen, nama dokumen, nama file, dan waktu yang ditampilkan.
3. Perhatikan hak akses dokumen Jika sistem menampilkan pembatasan akses, dokumen tidak dapat dibuka oleh role yang digunakan.
4. Lanjutkan proses review Gunakan informasi dokumen yang tersedia sebagai bagian dari pemeriksaan transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: Synthetic checklist/review/compliance; official decisions locked.
Status policy historis: PARTIAL

## 15-121 — Tinjau Analisis & Compliance
Modul: Worklist review | Halaman: 121 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka tab Analisis & Compliance Pilih tab Analisis & Compliance pada detail transaksi.
2. Periksa indikator compliance Tinjau Threshold, TKT, PEP, DTTOT/DPPPSPM, Risk Profile, dan TKM.
3. Tinjau alasan indikator Gunakan Lihat alasan atau keterangan indikator yang tersedia untuk memahami hasil pemeriksaan.
4. Periksa bagian Analisis Tinjau hasil analisis/review yang tersedia sebelum menyelesaikan transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs; src/review-completion-view111.mjs; tests/beta-p0-history132.test.mjs; src/compliance.mjs; tests/beta-p0-consolidation135.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: Synthetic checklist/review/compliance; official decisions locked. | RC111: Synthetic case counts for threshold, TKT, TKM; current screening and risk/PEP, no DTTOT/DPPPSPM official result. | RC132: explicit follow-up attention for ESCALATED_DEMO manual cases for Threshold/TKT/TKM. Closed cases remain recorded but not presented as open. Simulation only; official decisions and runtime acceptance pending. | RC135 screening and AML transaction links scoped to tenant/branch/CIF; candidate confirmation hardening is not official screening.
Status policy historis: PARTIAL

## 15-122 — Selesaikan Review Transaksi
Modul: Worklist review | Halaman: 122 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pastikan review telah lengkap Periksa kembali catatan reviewer, TKM, data nasabah, dokumen, dan hasil compliance.
2. Klik Selesaikan Pada tab Review, klik Selesaikan setelah seluruh pemeriksaan telah sesuai.
3. Tunggu proses penyelesaian Tunggu hingga sistem memproses review dan menandai transaksi selesai.
4. Periksa Worklist Review Pastikan transaksi yang telah selesai tidak lagi muncul pada daftar transaksi yang perlu direview.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/review-context9910.mjs; src/review-completion111.mjs; app/components/review-completion.jsx; tests/beta-worklist111.test.mjs; src/domain.mjs; tests/beta-review-integrity134.test.mjs
Catatan: Maker-checker, customer and invoice context, metadata corrections and review. Business date after issuance and evidence removal restricted; confirm scope alternative. Historical step-specific note: Synthetic checklist/review/compliance; official decisions locked. | RC111: Local test confirms correction does not complete review; independent approval removes transaction from pending list. | RC134: rejection checks payment/handover and every reserved position before mutation; cancellation uses same validated release plan. Tests cover missing, insufficient, corrupt and duplicate positions, maker-checker, replay, approval and BNB. Actual runtime acceptance pending.
Status policy historis: PARTIAL

## 16-124 — Buka Menu Transaksi
Modul: Transaksi terhapus | Halaman: 124 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih menu Transaksi Buka menu Transaksi untuk menampilkan daftar transaksi aktif KUPVA BB.
2. Tinjau transaksi Periksa Nomor Resi, Nasabah, Jenis, Total Rupiah, Status, dan User sebelum melakukan penghapusan.
3. Gunakan pencarian bila diperlukan Gunakan kolom pencarian atau Filter untuk menemukan transaksi yang akan dihapus.
4. Klik ikon Hapus Klik ikon tempat sampah pada baris transaksi yang akan dipindahkan ke arsip.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 16-125 — Konfirmasi Hapus Transaksi
Modul: Transaksi terhapus | Halaman: 125 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Periksa nomor transaksi Pastikan nomor transaksi pada dialog Hapus transaksi sesuai dengan transaksi yang dipilih.
2. Isi Alasan hapus Masukkan alasan penghapusan pada field Alasan hapus yang bertanda wajib.
3. Tinjau peringatan Perhatikan informasi bahwa transaksi akan dihapus dari daftar dan dipindahkan ke arsip.
4. Klik Hapus Klik Hapus untuk mengonfirmasi penghapusan transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 16-126 — Pastikan Transaksi Diarsipkan
Modul: Transaksi terhapus | Halaman: 126 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Tunggu notifikasi berhasil Tunggu hingga sistem menampilkan notifikasi Transaksi dihapus dan diarsipkan.
2. Periksa daftar transaksi Pastikan transaksi yang dihapus tidak lagi tampil pada daftar transaksi aktif.
3. Pastikan daftar tetap tersedia Tinjau transaksi lain pada halaman untuk memastikan proses penghapusan telah selesai.
4. Lanjut ke Transaksi Terhapus Buka menu Transaksi Terhapus untuk memeriksa arsip transaksi yang baru dihapus.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 16-127 — Buka Menu Transaksi Terhapus
Modul: Transaksi terhapus | Halaman: 127 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Pilih Transaksi Terhapus Pada menu Transaksi, pilih Transaksi Terhapus untuk membuka daftar arsip transaksi.
2. Tinjau daftar arsip Periksa Nomor Resi, Jenis, Nasabah, Total Rupiah, Status sebelum dihapus, dan Dihapus oleh.
3. Cari transaksi bila diperlukan Gunakan kolom pencarian untuk mencari nomor resi, nasabah, atau pihak yang menghapus.
4. Buka detail arsip Klik ikon detail pada kolom Aksi untuk melihat informasi transaksi terhapus secara lengkap.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 16-128 — Tinjau Detail Arsip Transaksi
Modul: Transaksi terhapus | Halaman: 128 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Periksa ringkasan transaksi Tinjau Total Valas, Total Rupiah, dan jumlah Baris Pecahan pada bagian atas detail arsip.
2. Periksa alasan penghapusan Tinjau Alasan hapus untuk mengetahui dasar transaksi dipindahkan ke arsip.
3. Tinjau identitas transaksi Periksa nasabah, nomor identitas, waktu transaksi, status sebelum dihapus, pihak yang menghapus, dan waktu penghapusan.
4. Periksa rincian transaksi Tinjau metode pembayaran serta daftar mata uang, pecahan, harga, nilai valas, dan subtotal.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 16-129 — Filter Transaksi Terhapus
Modul: Transaksi terhapus | Halaman: 129 | Triase: ALTERNATIVE_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Transaksi Terhapus untuk membuka panel penyaringan.
2. Pilih Jenis transaksi Pilih jenis transaksi yang ingin ditampilkan bila diperlukan.
3. Atur periode penghapusan Isi Dihapus dari tanggal dan Dihapus s/d tanggal untuk membatasi periode arsip.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk menghapus parameter penyaringan.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/domain.mjs
Catatan: Archive instead of destructive delete; confirm search/filter/detail and historical retention. Historical step-specific note: Archive draft only, retained reason and history; financial delete/reversal forbidden.
Status policy historis: DIFFERENT_CONTROL

## 17-131 — Buka Menu Transaksi
Modul: Transaksi | Halaman: 131 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Transaksi Buka menu Transaksi untuk menampilkan seluruh transaksi aktif KUPVA BB.
2. Tinjau daftar transaksi Periksa Nomor Resi, Nasabah, Jenis, Total Rupiah, Status, User, serta ikon aksi pada setiap baris.
3. Gunakan pencarian bila diperlukan Masukkan nomor resi, nama, atau identitas nasabah pada kolom pencarian lalu klik Cari.
4. Gunakan aksi transaksi Gunakan Filter, Show Summary, Excel, +Transaksi, atau ikon aksi sesuai kebutuhan pengelolaan transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending.
Status policy historis: PARTIAL

## 17-132 — Filter Data Transaksi
Modul: Transaksi | Halaman: 132 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Transaksi untuk membuka panel penyaringan.
2. Atur status dan jenis Pilih Status, Jenis transaksi, serta rentang Tanggal dari dan Tanggal s/d sesuai kebutuhan.
3. Lengkapi parameter compliance Atur Threshold, DTTOT, PEP, High Risk Negara, TKM, dan TKT untuk mempersempit hasil pencarian.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk menghapus seluruh parameter.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs; src/journal-compliance121.mjs; src/journal-compliance-view121.mjs; src/sql-read20.mjs; app/components/journal-worklist.jsx; tests/beta-journal-compliance121.test.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending. RC121 adds Manager/Compliance recorded Threshold/TKT/TKM and current screening/last decided PEP/risk filters, applies before pagination and exports; no URL navigation persistence. No official DTTOT or high-risk country-specific evaluation; Admin/Teller excluded intentionally. Runtime acceptance NOT_RUN.
Status policy historis: PARTIAL

## 17-133 — Tampilkan Ringkasan Transaksi
Modul: Transaksi | Halaman: 133 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Show Summary Klik Show Summary untuk menampilkan kartu ringkasan pada bagian atas daftar transaksi.
2. Tinjau total transaksi Periksa Total transaksi serta jumlah transaksi BNS dan BNB yang tercatat.
3. Periksa status transaksi Tinjau jumlah transaksi Selesai, Approval, dan Total rupiah transaksi selesai.
4. Sembunyikan ringkasan Klik Hide Summary untuk menyembunyikan ringkasan dan memperluas area daftar transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs; src/transaction-summary127.mjs; src/sql-read20.mjs; src/sql-read24.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending. | RC127: all filtered rows now provide BNS/BNB counts and operational realization count/IDR (FINANCIAL_REVIEW with VERIFIED payment and HANDED_OVER). Explicitly not accounting approval; draft/cancelled included only in nominal listed. JSON and mocked native SQL tests pass; actual PG/browser and SINTA completed-status mapping pending.
Status policy historis: PARTIAL

## 17-134 — Unduh Invoice Transaksi dalam ZIP
Modul: Transaksi | Halaman: 134 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka pilihan Excel Buka menu dropdown pada tombol Excel untuk mengakses opsi pengunduhan invoice bila tersedia.
2. Pilih Download Invoice Pilih opsi Download Invoice (ZIP) untuk membuka dialog pengunduhan invoice transaksi selesai.
3. Atur rentang waktu Isi Dari (tanggal & jam) dan Sampai (tanggal & jam) sesuai periode invoice yang dibutuhkan.
4. Unduh file ZIP Klik Download ZIP untuk mengunduh kumpulan PDF invoice pada rentang waktu tersebut.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped note ZIP, PDF/HTML supported; official note layout pending.
Status policy historis: PARTIAL

## 17-135 — Buat Transaksi Baru dari Daftar
Modul: Transaksi | Halaman: 135 | Triase: SIM_STEP_ACCEPTANCE_PENDING | Acceptance: NOT_RUN

1. Klik + Transaksi Klik + Transaksi pada bagian kanan atas halaman Transaksi.
2. Pilih jenis transaksi Tinjau pilihan Penjualan dan Pembelian yang ditampilkan pada menu dropdown.
3. Buka Penjualan Pilih Penjualan untuk membuka proses transaksi Penjualan (BNS).
4. Buka Pembelian Pilih Pembelian untuk membuka proses transaksi Pembelian (BNB).

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role.
Status policy historis: AVAILABLE_SIM

## 17-136 — Tinjau Detail Ringkasan Transaksi
Modul: Transaksi | Halaman: 136 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka detail transaksi Klik ikon detail pada transaksi yang akan ditinjau untuk membuka halaman detail transaksi.
2. Tinjau Ringkasan Pada tab Ringkasan, periksa Total Rupiah, Nilai Valas, Kurs rata-rata, dan jumlah Baris valas.
3. Periksa rincian valas Tinjau Mata uang, Pecahan, Lembar, Nilai Valas, Kurs, dan Subtotal IDR pada tabel Rincian.
4. Tinjau informasi transaksi Periksa Sumber dana, Tujuan penggunaan, Pembayaran, serta panel Perhatian pada sisi kiri.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs; src/transaction-summary127.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending. | RC127: volume per denomination line, currency-separated totals, line count and weighted snapshot rates (two decimal half-up with BigInt), mismatch warning and empty draft handling. No financial mutation; no mixed FC total. Browser and exact SINTA tab layout remain pending.
Status policy historis: PARTIAL

## 17-137 — Tinjau Data Nasabah Transaksi
Modul: Transaksi | Halaman: 137 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka tab Nasabah Pada detail transaksi, klik tab Nasabah untuk menampilkan data nasabah yang terkait.
2. Periksa profil nasabah Periksa nama, kategori/risk profile, status PEP, Customer ID, dan jenis nasabah.
3. Tinjau identitas dan kontak Tinjau identitas, tempat/tanggal lahir, jenis kelamin, kewarganegaraan, pekerjaan, telepon, dan alamat.
4. Periksa indikator perhatian Periksa panel Perhatian untuk melihat kondisi risk profile atau indikator lain yang terkait dengan transaksi.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs; app/components/customer-context.jsx; src/review-context9910.mjs; src/customer-context9933.mjs; tests/beta-review-context128.test.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending. | RC128: current KYC and transaction name snapshot shown separately; Customer ID, birthplace, gender, date-only birth date, synthetic contact and exact pre-masked identity marker (raw reference omitted). Manager/Compliance only; risk/PEP and attention in adjacent analysis panel. No historical identity snapshot or exact SINTA tab parity. Browser acceptance NOT_RUN.
Status policy historis: PARTIAL

## 17-138 — Tinjau Analisis & Compliance
Modul: Transaksi | Halaman: 138 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Analisis & Compliance Pada detail transaksi, klik tab Analisis & Compliance.
2. Periksa indikator compliance Tinjau Threshold, TKT, PEP, DTTOT/DPPPSPM, Risk Profile, dan TKM yang ditampilkan.
3. Tinjau alasan dan indikator TKM Gunakan Lihat alasan atau keterangan indikator untuk memahami hasil pemeriksaan compliance dan penandaan TKM.
4. Periksa catatan analisis Periksa Catatan Reviewer / Approver dan Catatan operator (TKM) pada bagian Analisis bila tersedia.

Source: app/components/journal-worklist.jsx; app/components/transaction-workspace.jsx; src/journal-page.mjs; app/components/review-completion.jsx; src/review-completion111.mjs; src/review-completion-view111.mjs; tests/beta-review-context128.test.mjs
Catatan: Journal paging/filter, summary, invoice ZIP and PDF; exact columns, date semantics, read-only compliance context acceptance pending. Historical step-specific note: Scoped journal/filter and summary; exact detailed field parity pending. | RC128: explicit recorded THRESHOLD/TKT/TKM statuses, attention for high/unknown risk, PEP, screening and open cases; official DTTOT/DPPPSPM explicitly not checked, no official threshold assessment. Transaction reviewer note and manual operator TKM indicators, no raw AML case notes. Case totals exclude mismatched policy/scope and orphan customer; local tests pass. Runtime acceptance NOT_RUN.
Status policy historis: PARTIAL

## 18-140 — Buka Menu Semua Transaksi
Modul: Semua transaksi | Halaman: 140 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Semua Transaksi Buka Laporan → Laporan Transaksi lalu pilih Semua Transaksi.
2. Tinjau daftar transaksi Periksa waktu, nomor resi, jenis, nasabah, currency, pecahan, lembar, kurs, nilai valas, total rupiah, dan indikator transaksi.
3. Gunakan pencarian Masukkan nomor resi atau nama nasabah pada kolom pencarian lalu klik Cari.
4. Gunakan aksi laporan Gunakan Filter, Excel, atau PDF sesuai kebutuhan penelusuran dan pelaporan data transaksi.

Source: src/report-detail.mjs; src/report15.mjs; src/sql-report71.mjs; app/components/operations.jsx; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Internal ALL report; check fields, precise timestamp semantics, filtered export/PDF. Historical step-specific note: Internal report metadata, snapshot/export; original timestamp is draft creation.
Tambahan RC129: RC129: ALL analytical 19 columns, name from recorded customer_label only, OR search receipt/name; no fallback to current profile. Legacy summary/extended retained. Draft creation WIB still not approval or settlement timestamp.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 18-141 — Filter Laporan Semua Transaksi
Modul: Semua transaksi | Halaman: 141 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Semua Transaksi untuk membuka panel Filter Laporan Transaksi.
2. Atur periode laporan Isi Tanggal dari dan Tanggal sampai sesuai periode laporan yang ingin ditampilkan.
3. Pilih parameter transaksi Pilih Jenis, Status, dan Mata uang untuk mempersempit data laporan sesuai kebutuhan.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk menghapus seluruh parameter.

Source: src/report15.mjs; src/report-preflight997.mjs; src/analytics-polish9978.mjs; app/components/operations.jsx
Catatan: Internal ALL report; check fields, precise timestamp semantics, filtered export/PDF. Historical step-specific note: Internal report metadata, snapshot/export; original timestamp is draft creation.
Tambahan RC129: RC129: name/resi filter intersects dates, direction, workflow/payment/physical and whole-transaction currency filter; validation, reset, effective parameter display. Preview required; no browser UAT.
Status policy historis: PARTIAL

## 18-142 — Ekspor Laporan Transaksi ke Excel
Modul: Semua transaksi | Halaman: 142 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Excel Klik Excel pada halaman Semua Transaksi setelah data dan periode laporan sudah sesuai.
2. Tunggu file dibuat Tunggu hingga sistem selesai membuat dan mengunduh file laporan transaksi.
3. Buka hasil ekspor Buka file Excel hasil ekspor lalu pilih sheet Transaksi.
4. Periksa data laporan Periksa periode dan kolom laporan seperti Waktu, KPW, KUPVA BB, No. Resi, Jenis, Nasabah, Currency, kurs, nilai, dan indikator transaksi.

Source: src/report-detail.mjs; src/report-view9946.mjs; src/xlsx-export.mjs; app/components/file-download.jsx; app/components/operations.jsx
Catatan: Internal ALL report; check fields, precise timestamp semantics, filtered export/PDF. Historical step-specific note: Internal report metadata, snapshot/export; original timestamp is draft creation.
Tambahan RC129: RC129: ALL snapshot exports same rows/columns, Transaksi worksheet, inline string cells. KPW and KUPVA BB official identifiers not mapped; no inferred values. Snapshot save required and period remains in snapshot parameters; workbook does not have separate period metadata.
Status policy historis: PARTIAL

## 18-143 — Unduh Laporan Transaksi ke PDF
Modul: Semua transaksi | Halaman: 143 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik PDF Klik PDF pada halaman Semua Transaksi setelah filter laporan telah ditentukan.
2. Tunggu laporan dibuat Tunggu hingga sistem selesai menghasilkan dokumen PDF Laporan Transaksi.
3. Tinjau isi PDF Periksa judul, periode, waktu cetak, jumlah baris, serta rincian transaksi pada dokumen.
4. Simpan atau cetak laporan Gunakan fitur browser untuk menyimpan, mengunduh, atau mencetak PDF sesuai kebutuhan dokumentasi.

Source: src/report-detail.mjs; src/report-view9946.mjs; src/report-pdf.mjs; app/components/operations.jsx
Catatan: Internal ALL report; check fields, precise timestamp semantics, filtered export/PDF. Historical step-specific note: Internal report metadata, snapshot/export; original timestamp is draft creation.
Tambahan RC129: RC129: PDF accepts 19 ALL columns and includes name/receipt filter; 500-row limit, Latin/WinAnsi only, HTML/XLSX fallback. Snapshot timestamp not actual print time; actual browser download/print untested.
Status policy historis: PARTIAL

## 19-144 — Buka Menu Transaksi Konsolidasi
Modul: Transaksi konsolidasi | Halaman: 144 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Transaksi Konsolidasi Buka Laporan → Laporan Transaksi lalu pilih Transaksi Konsolidasi.
2. Tinjau data konsolidasi Periksa KUPVA BB, Cabang, Waktu, No. Resi, Jenis, Nasabah, Currency, Pecahan, Lembar, Kurs, Nilai Valas, dan data transaksi lainnya.
3. Gunakan pencarian Masukkan nomor resi atau nama nasabah pada kolom pencarian lalu klik Cari.
4. Gunakan aksi laporan Gunakan Filter, Excel, atau PDF sesuai kebutuhan monitoring dan pelaporan konsolidasi.

Source: src/report-detail.mjs; src/report15.mjs; app/components/operations.jsx; src/recap-navigation118.mjs; tests/beta-recap-navigation118.test.mjs; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Aggregate and separate line detail available since DEV999; compare required fields, search and exports. Historical step-specific note: Consolidation aggregate by branch with drilldown, not identical to SINTA detailed table. | RC118: direct row Detail in live consolidated analytic view; line layout and saved snapshots intentionally remain read-only. Local tests PASS; runtime acceptance NOT_RUN.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 19-145 — Filter Laporan Transaksi Konsolidasi
Modul: Transaksi konsolidasi | Halaman: 145 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Transaksi Konsolidasi untuk membuka panel Filter Laporan Transaksi Konsolidasi.
2. Atur periode laporan Isi Tanggal dari dan Tanggal sampai sesuai periode laporan yang ingin ditampilkan.
3. Pilih cabang dan transaksi Pilih Cabang / unit, Jenis, Status, dan Mata uang untuk mempersempit data laporan sesuai kebutuhan.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter atau Reset untuk menghapus seluruh parameter.

Source: src/report-detail.mjs; src/report15.mjs; app/components/operations.jsx
Catatan: Aggregate and separate line detail available since DEV999; compare required fields, search and exports. Historical step-specific note: Consolidation aggregate by branch with drilldown, not identical to SINTA detailed table.
Status policy historis: PARTIAL

## 19-146 — Ekspor Transaksi Konsolidasi ke Excel
Modul: Transaksi konsolidasi | Halaman: 146 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Excel Klik Excel pada halaman Transaksi Konsolidasi setelah data dan periode laporan sudah sesuai.
2. Tunggu file dibuat Tunggu hingga sistem selesai membuat dan mengunduh file laporan transaksi konsolidasi.
3. Buka hasil ekspor Buka file Excel hasil ekspor lalu pilih sheet Transaksi Konsolidasi.
4. Periksa data laporan Periksa periode dan kolom laporan seperti KUPVA BB, Cabang, Waktu, No. Resi, Jenis, Nasabah, Currency, kurs, nilai, indikator, dan Operator.

Source: src/report-detail.mjs; src/report15.mjs; app/components/operations.jsx
Catatan: Aggregate and separate line detail available since DEV999; compare required fields, search and exports. Historical step-specific note: Consolidation aggregate by branch with drilldown, not identical to SINTA detailed table.
Status policy historis: PARTIAL

## 19-147 — Unduh Transaksi Konsolidasi ke PDF
Modul: Transaksi konsolidasi | Halaman: 147 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik PDF Klik PDF pada halaman Transaksi Konsolidasi setelah filter laporan telah ditentukan.
2. Tunggu laporan dibuat Tunggu hingga sistem selesai menghasilkan dokumen PDF Laporan Transaksi Konsolidasi.
3. Tinjau isi PDF Periksa judul, periode, waktu cetak, jumlah baris, serta rincian transaksi KUPVA BB pusat dan cabang.
4. Simpan atau cetak laporan Gunakan fitur browser untuk menyimpan, mengunduh, atau mencetak PDF sesuai kebutuhan dokumentasi.

Source: src/report-detail.mjs; src/report15.mjs; app/components/operations.jsx
Catatan: Aggregate and separate line detail available since DEV999; compare required fields, search and exports. Historical step-specific note: Consolidation aggregate by branch with drilldown, not identical to SINTA detailed table.
Status policy historis: PARTIAL

## 20-148 — Buka Menu Rekap Transaksi
Modul: Rekap transaksi | Halaman: 148 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Rekap Transaksi Buka Laporan → Laporan Transaksi lalu pilih Rekap Transaksi.
2. Pilih tampilan laporan Pilih Harian, Mingguan, atau Bulanan sesuai bentuk rekap yang dibutuhkan.
3. Atur periode laporan Isi Tanggal dari dan Tanggal sampai lalu klik Terapkan untuk menampilkan data.
4. Tinjau hasil rekap Periksa Periode, Jumlah Transaksi, BNS, BNB, Total Rupiah, Rp BNS, Rp BNB, dan Detail.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx; src/recap-navigation118.mjs; tests/beta-recap-navigation118.test.mjs; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending. | RC113 adds distinct BNS/BNB frequency columns alongside IDR amounts for every report view; exact JSON/SQL-adapter parity tested. Actual browser/PG acceptance pending. | RC118: direct row Detail on live v4 analytic report for Manager/Admin; existing selector retained, group response checked against current preview.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 20-149 — Atur Tanggal Awal Rekap
Modul: Rekap transaksi | Halaman: 149 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Tanggal dari Klik field Tanggal dari untuk membuka kalender pemilihan tanggal.
2. Tinjau bulan dan tahun Pastikan bulan dan tahun pada kalender sesuai dengan periode laporan yang akan dibuat.
3. Pilih tanggal awal Klik tanggal yang akan digunakan sebagai awal periode laporan.
4. Periksa hasil pilihan Pastikan Tanggal dari telah terisi sesuai tanggal awal yang ditentukan.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending.
Status policy historis: PARTIAL

## 20-150 — Atur Tanggal Akhir Rekap
Modul: Rekap transaksi | Halaman: 150 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Tanggal sampai Klik field Tanggal sampai untuk membuka kalender pemilihan tanggal.
2. Tinjau periode kalender Pastikan bulan dan tahun sesuai dengan periode akhir laporan yang dibutuhkan.
3. Pilih tanggal akhir Klik tanggal yang akan digunakan sebagai batas akhir periode laporan.
4. Terapkan periode Pastikan kedua tanggal sudah sesuai lalu klik Terapkan untuk memperbarui rekap.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending.
Status policy historis: PARTIAL

## 20-151 — Filter Laporan Rekap Transaksi
Modul: Rekap transaksi | Halaman: 151 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Rekap Transaksi untuk membuka panel Filter Rekap Transaksi.
2. Pilih Jenis transaksi Pilih jenis transaksi yang ingin ditampilkan atau gunakan Semua jenis untuk seluruh transaksi.
3. Terapkan filter Klik Terapkan untuk menampilkan rekap sesuai jenis transaksi yang dipilih.
4. Reset filter Klik Reset untuk menghapus parameter filter dan mengembalikan tampilan rekap awal.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending.
Status policy historis: PARTIAL

## 20-152 — Ekspor Rekap Transaksi ke Excel
Modul: Rekap transaksi | Halaman: 152 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Excel Klik Excel pada halaman Rekap Transaksi setelah tampilan dan periode laporan sudah sesuai.
2. Tunggu file dibuat Tunggu hingga sistem selesai membuat dan mengunduh file Laporan Rekap Transaksi.
3. Buka hasil ekspor Buka file Excel hasil ekspor untuk melihat data rekap transaksi.
4. Periksa data laporan Tinjau Periode, Granularitas, Jumlah Transaksi, BNS, BNB, total rupiah, serta nilai ekuivalen USD.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending. | RC113 frequency columns retained in snapshot/export payload. XLSX uses existing exact snapshot export; equivalent USD is not calculated without a verified historical basis. Browser export acceptance pending. | RC120 opt-in internal USD equivalent: actual booked pure USD or frozen USD100/A reference at submission for other transactions; missing group coverage explicitly unavailable, no backfill. XLSX snapshot preserves values. Regulatory reference method, runtime acceptance and historical non-USD without reference remain open.
Status policy historis: PARTIAL

## 20-153 — Unduh Rekap Transaksi ke PDF
Modul: Rekap transaksi | Halaman: 153 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik PDF Klik PDF pada halaman Rekap Transaksi setelah tampilan, periode, dan filter telah ditentukan.
2. Tunggu laporan dibuat Tunggu hingga sistem selesai menghasilkan dokumen PDF Laporan Rekap Transaksi.
3. Tinjau isi PDF Periksa judul, periode, waktu cetak, jumlah baris, granularitas, dan nilai rekap BNS/BNB.
4. Simpan atau cetak laporan Gunakan fitur browser untuk menyimpan, mengunduh, atau mencetak PDF sesuai kebutuhan.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending. | RC113 PDF generation tested with frequency columns and existing snapshot markers. Actual download acceptance pending.
Status policy historis: PARTIAL

## 20-154 — Tinjau Detail Periode Rekap
Modul: Rekap transaksi | Halaman: 154 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Detail Klik Detail pada periode rekap yang ingin diperiksa lebih lanjut.
2. Periksa ringkasan periode Tinjau Jumlah Transaksi, Total Rupiah, Periode, Label periode, dan Bucket.
3. Tinjau daftar transaksi Periksa Waktu, No. Resi, Jenis, Total Rupiah, Operator, dan Status pada periode tersebut.
4. Buka transaksi tertentu Klik ikon detail pada salah satu transaksi untuk melihat rincian transaksi secara lengkap.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx; src/recap-navigation118.mjs; tests/beta-recap-navigation118.test.mjs
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending. | RC113 drilldown adds BNS/BNB count summary, period label, workflow and creation time WIB (not settlement time); scoped detail and no source mutation tested. Direct per-row action and browser acceptance pending. | RC118: direct Detail per period, correct effective filters, hash, pagination and counts; focus moves to selected detail panel. Local tests PASS; runtime acceptance NOT_RUN.
Status policy historis: PARTIAL

## 20-155 — Tinjau Detail Transaksi dari Rekap
Modul: Rekap transaksi | Halaman: 155 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa identitas transaksi Tinjau nama nasabah, nomor resi, waktu transaksi, KUPVA BB, cabang, total IDR, kurs, dan status.
2. Tinjau Ringkasan transaksi Periksa Total Rupiah, Nilai Valas, Kurs rata- rata, jumlah baris valas, dan tabel rincian.
3. Periksa informasi transaksi Tinjau Sumber dana, Tujuan penggunaan, Pembayaran, serta indikator Perhatian pada panel kiri.
4. Gunakan tab pemeriksaan lain Buka Nasabah atau Analisis & Compliance bila diperlukan untuk pemeriksaan lanjutan.

Source: src/report-bucket78.mjs; src/report-drilldown53.mjs; app/components/operations.jsx; src/recap-navigation118.mjs; tests/beta-recap-navigation118.test.mjs
Catatan: Daily/weekly/monthly recap, drilldown and snapshot; verify report fields and filter to export. Historical step-specific note: Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending. | RC118: direct access to scoped transaction list from selected period, existing full transaction Detail action retained; runtime acceptance NOT_RUN.
Status policy historis: PARTIAL

## 21-156 — Buka Menu Transaksi Threshold
Modul: Transaksi threshold | Halaman: 156 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Pilih menu Transaksi Threshold Buka Laporan → Laporan Transaksi lalu pilih Transaksi Threshold.
2. Informasi Data Menampilkan informasi yaitu No. resi, Jenis, Nasabah, Total rupiah dan lainnya.
3. Status Laporan Menampilkan informasi laporan dengan status Transaksi Threshold.
4. Kolom Pencarian Gunakan kolom pencarian agar data dapat dicari dengan epat dan akurat.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: THRESHOLD manual case preview; AML internal export disabled and official submission blocked; synthetic beta export decision needed. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 21-157 — Filter Laporan Transaksi Threshold
Modul: Transaksi threshold | Halaman: 157 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Buka Filter Klik Filter pada halaman Laporan Transaksi Threshold untuk membuka panel Filter Transaksi.
2. Pilih Jenis transaksi Pilih jenis transaksi yang ingin ditampilkan atau gunakan Semua jenis untuk seluruh transaksi.
3. Terapkan filter Klik Terapkan untuk menampilkan rekap sesuai jenis transaksi yang dipilih.
4. Reset filter Klik Reset untuk menghapus parameter filter dan mengembalikan tampilan rekap awal.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: THRESHOLD manual case preview; AML internal export disabled and official submission blocked; synthetic beta export decision needed. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 21-158 — Ekspor Transaksi Threshold ke Excel
Modul: Transaksi threshold | Halaman: 158 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Klik Excel Klik Excel pada halaman Laporan Transaksi Threshold setelah tampilan dan periode laporan sudah sesuai.
2. Tunggu file dibuat Tunggu hingga sistem selesai membuat dan mengunduh file Laporan Transaksi Threshold.
3. Buka hasil ekspor Buka file Excel hasil ekspor untuk melihat data Laporan transaksi threshold.
4. Periksa data laporan TinjauWaktu, KPW, KUPVA BB, No. Resi dan data laporan lainnya.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/operations.jsx
Catatan: DEV98: snapshot-scoped watermarked synthetic XLSX/PDF practice export, audited, role and scope checked. Official format, complete SINTA columns and submission not approved; actual browser and PostgreSQL acceptance pending.
Status policy historis: POLICY_BLOCKED

## 21-159 — Unduh Laporan Transaksi Threshold ke PDF
Modul: Transaksi threshold | Halaman: 159 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Klik PDF Klik PDF pada halaman \ Transaksi Threshold setelah tampilan, periode, dan filter telah ditentukan.
2. Tunggu laporan dibuat Tunggu hingga sistem selesai menghasilkan dokumen PDF Laporan Transaksi Threshold.
3. Tinjau isi PDF Periksa judul, periode, waktu cetak, jumlah baris, granularitas, dan nilai rekap BNS/BNB.
4. Simpan atau cetak laporan Gunakan fitur browser untuk menyimpan, mengunduh, atau mencetak PDF sesuai kebutuhan.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/operations.jsx
Catatan: DEV98: snapshot-scoped watermarked synthetic XLSX/PDF practice export, audited, role and scope checked. Official format, complete SINTA columns and submission not approved; actual browser and PostgreSQL acceptance pending.
Status policy historis: POLICY_BLOCKED

## 22-160 — Buka Menu TKT
Modul: TKT | Halaman: 160 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA Pastikan akun yang digunakan memiliki hak akses Admin KUPVA.
2. Pilih menu TKT Pada panel navigasi, buka Laporan → Laporan Transaksi lalu pilih TKT.
3. Kenali informasi laporan Halaman Laporan LTKT menampilkan Resi/Waktu, Nasabah, KUPVA BB/KPw, Jenis/Metode, Total Rupiah, Flag, dan Status.
4. Gunakan fitur yang tersedia Gunakan Cari, Filter, Excel, atau PDF sesuai kebutuhan.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: TKT manual candidate preview; no legal accumulation; AML export disabled. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 22-161 — Filter Laporan TKT
Modul: TKT | Halaman: 161 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Buka panel Filter Klik tombol Filter pada bagian kanan atas halaman Laporan LTKT.
2. Tentukan periode Isi Tanggal dari dan Tanggal sampai sesuai periode yang ingin ditinjau.
3. Sesuaikan cakupan laporan Pilih Wilayah KPw dan Jenis transaksi sesuai kebutuhan pengawasan.
4. Terapkan atau Reset Klik Terapkan untuk menggunakan filter atau Reset untuk menghapus kriteria yang dipilih.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: TKT manual candidate preview; no legal accumulation; AML export disabled. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 22-162 — Ekspor Laporan TKT
Modul: TKT | Halaman: 162 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Siapkan data laporan Atur pencarian dan filter terlebih dahulu agar data laporan sesuai kebutuhan.
2. Pilih format ekspor Klik Excel untuk format spreadsheet atau PDF untuk dokumen siap baca dan cetak.
3. Periksa data yang diekspor Pastikan data yang diekspor mengikuti periode dan kriteria yang sedang digunakan pada halaman laporan.
4. Gunakan hasil laporan Simpan hasil ekspor untuk kebutuhan analisis, dokumentasi, atau pelaporan.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/operations.jsx
Catatan: DEV98: snapshot-scoped watermarked synthetic XLSX/PDF practice export, audited, role and scope checked. Official format, complete SINTA columns and submission not approved; actual browser and PostgreSQL acceptance pending.
Status policy historis: POLICY_BLOCKED

## 23-163 — Buka Menu TKM
Modul: TKM | Halaman: 163 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Masuk sebagai Admin KUPVA Pastikan akun yang digunakan memiliki hak akses Admin KUPVA.
2. Pilih menu TKM Pada panel navigasi, buka Laporan → Laporan Transaksi lalu pilih TKM.
3. Kenali informasi laporan Laporan LTKM menampilkan Resi/Waktu, Nasabah, KUPVA BB/KPw, Jenis, Total Rupiah, Keterangan LTKM, dan Status.
4. Gunakan fitur yang tersedia Gunakan Cari, Filter, Excel, atau PDF sesuai kebutuhan.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: TKM manual candidate preview; no official classification or export. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 23-164 — Filter Laporan TKM
Modul: TKM | Halaman: 164 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Buka panel Filter Klik tombol Filter pada bagian kanan atas halaman Laporan TKM.
2. Tentukan periode Isi Tanggal dari dan Tanggal sampai sesuai periode yang ingin ditinjau.
3. Sesuaikan cakupan laporan Pilih Wilayah KPw dan Jenis transaksi sesuai kebutuhan pengawasan.
4. Terapkan atau Reset Klik Terapkan untuk menggunakan filter atau Reset untuk menghapus kriteria yang dipilih.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs
Catatan: TKM manual candidate preview; no official classification or export. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 23-165 — Ekspor Laporan TKM
Modul: TKM | Halaman: 165 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Siapkan data laporan Atur pencarian dan filter terlebih dahulu agar data laporan sesuai kebutuhan.
2. Pilih format ekspor Klik Excel untuk format spreadsheet atau PDF untuk dokumen siap baca dan cetak.
3. Periksa data yang diekspor Pastikan hasil ekspor mengikuti periode dan kriteria yang sedang digunakan pada halaman laporan.
4. Gunakan hasil laporan Simpan hasil ekspor untuk kebutuhan analisis, dokumentasi, atau pelaporan.

Source: src/operations.mjs; src/report-detail.mjs; src/compliance.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/operations.jsx
Catatan: DEV98: snapshot-scoped watermarked synthetic XLSX/PDF practice export, audited, role and scope checked. Official format, complete SINTA columns and submission not approved; actual browser and PostgreSQL acceptance pending.
Status policy historis: POLICY_BLOCKED

## 24-166 — Buka Laporan Kurs
Modul: Laporan kurs | Halaman: 166 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Laporan Kurs Pada sidebar, buka Laporan →Laporan Kurs untuk menampilkan data kurs..
2. Tinjau data kurs Periksa Tanggal, Currency, Kurs Master/JISDOR, Kurs BNS KUPVA BB, statistik BNS, Kurs BNB KUPVA BB, dan statistik BNB.
3. Gunakan fitur sesuai kebutuhan Gunakan Cari, Filter, Excel, atau PDF sesuai data kurs yang ingin ditinjau atau diekspor.

Source: src/report-detail.mjs; src/rate-history71.mjs; app/components/operations.jsx; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Internal rate report, exact denomination filters; official JISDOR not enabled. Historical step-specific note: Exact item filter and snapshot for internal rates; JISDOR official field locked.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 24-167 — Filter Data Laporan Kurs
Modul: Laporan kurs | Halaman: 167 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Filter Klik tombol Filter untuk membuka panel Filter Laporan Kurs di sisi kanan halaman.
2. Tentukan periode laporan Isi Tanggal dari dan Tanggal sampai sesuai rentang data kurs yang ingin ditampilkan.
3. Pilih Mata uang Gunakan field Mata uang untuk menampilkan currency tertentu atau pilih Semua untuk seluruh mata uang.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter. Gunakan Reset untuk mengembalikan seluruh kriteria ke kondisi awal.

Source: src/report-detail.mjs; src/rate-history71.mjs; app/components/operations.jsx
Catatan: Internal rate report, exact denomination filters; official JISDOR not enabled. Historical step-specific note: Exact item filter and snapshot for internal rates; JISDOR official field locked.
Status policy historis: PARTIAL

## 24-168 — Ekspor Laporan Kurs ke Excel
Modul: Laporan kurs | Halaman: 168 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan unit Admin KUPVA, periode, pencarian, dan filter sudah sesuai dengan data kurs yang ingin diekspor.
2. Klik Excel Klik tombol Excel pada bagian kanan atas halaman Laporan Kurs.
3. Buka file hasil ekspor Buka file Excel yang terunduh untuk melihat data kurs dalam format spreadsheet.
4. Periksa isi laporan Tinjau Tanggal, Currency, Kurs Master/JISDOR, Kurs BNS KUPVA BB, statistik BNS, Kurs BNB KUPVA BB, dan statistik BNB.

Source: src/report-detail.mjs; src/rate-history71.mjs; app/components/operations.jsx
Catatan: Internal rate report, exact denomination filters; official JISDOR not enabled. Historical step-specific note: Exact item filter and snapshot for internal rates; JISDOR official field locked.
Status policy historis: PARTIAL

## 24-169 — Ekspor Laporan Kurs ke PDF
Modul: Laporan kurs | Halaman: 169 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan unit, periode, dan filter sudah sesuai sebelum membuat laporan PDF.
2. Klik PDF Klik tombol PDF pada bagian kanan atas halaman Laporan Kurs.
3. Buka laporan PDF Sistem membuat laporan PDF sesuai parameter yang digunakan dan menampilkannya pada browser atau file hasil unduhan.
4. Periksa halaman laporan Tinjau periode, jumlah baris, mata uang, kurs master, kurs BNS, dan kurs BNB pada setiap halaman laporan.

Source: src/report-detail.mjs; src/rate-history71.mjs; app/components/operations.jsx
Catatan: Internal rate report, exact denomination filters; official JISDOR not enabled. Historical step-specific note: Exact item filter and snapshot for internal rates; JISDOR official field locked.
Status policy historis: PARTIAL

## 25-170 — Buka Laporan Transaksi Underlying
Modul: Transaksi underlying | Halaman: 170 | Triase: SIM_RUNTIME_EVIDENCE | Acceptance: NOT_RUN

1. Pilih menu Transaksi Underlying Pada sidebar, buka Laporan →Transaksi Underlying untuk menampilkan dokumen underlying transaksi.
2. Perhatikan informasi laporan Baca informasi bahwa hanya transaksi wajib underlying yang sudah memiliki unggahan dokumen yang ditampilkan.
3. Tinjau daftar dokumen Periksa Upload, No. Resi, Nomor Identitas, Jenis, Nama Nasabah, Jenis Dokumen, Nama File, Diunggah Oleh, dan aksi Detail.

Source: app/components/underlying.jsx; src/underlying9911.mjs; src/underlying-read9950.mjs
Catatan: Actual document directory exists; compliance-only scoped rows and validation runtime tested.
Status policy historis: PARTIAL

## 25-171 — Filter Data Transaksi Underlying
Modul: Transaksi underlying | Halaman: 171 | Triase: IMPROVED_SIM_RUNTIME | Acceptance: NOT_RUN

1. Klik Filter Klik tombol Filter untuk membuka panel Filter Laporan Underlying di sisi kanan halaman.
2. Isi Tanggal dari Tentukan tanggal awal periode dokumen underlying yang ingin ditampilkan.
3. Isi Tanggal sampai Tentukan tanggal akhir periode agar daftar dokumen dibatasi pada rentang waktu yang diperlukan.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter. Gunakan Reset untuk mengembalikan periode ke kondisi awal.

Source: app/components/underlying.jsx; src/underlying9911.mjs; src/underlying-read9950.mjs
Catatan: Applied upload date filters and route restoration runtime tested; private search excluded from URL.
Status policy historis: PARTIAL

## 25-172 — Ekspor Transaksi Underlying ke Excel
Modul: Transaksi underlying | Halaman: 172 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan periode, pencarian, dan filter sudah sesuai dengan dokumen underlying yang ingin diekspor.
2. Klik Excel Klik tombol Excel pada bagian kanan atas halaman Transaksi Underlying.
3. Buka file hasil ekspor Buka file Excel yang terunduh untuk melihat daftar dokumen underlying dalam format spreadsheet.
4. Periksa isi laporan Tinjau Upload, No. Resi, Nomor Identitas, Jenis Nasabah, Nama Nasabah, Jenis Dokumen, Nama File, dan Diunggah Oleh.

Source: app/components/underlying.jsx; src/underlying9911.mjs; src/underlying-read9950.mjs; src/domain.mjs; app/components/underlying.jsx
Catatan: DEV96: XLSX download of all filtered scoped document metadata (Compliance only), synthetic marker, no content, audited; local domain and serializer tests PASS. Actual browser/PG acceptance NOT_RUN; official format not claimed.
Status policy historis: PARTIAL

## 25-173 — Ekspor Transaksi Underlying ke PDF
Modul: Transaksi underlying | Halaman: 173 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan periode, dan filter sudah sesuai sebelum membuat laporan PDF.
2. Klik PDF Klik tombol PDF pada bagian kanan atas halaman Transaksi Underlying.
3. Buka laporan PDF Sistem membuat file PDF berisi daftar dokumen underlying sesuai parameter yang digunakan.
4. Periksa isi laporan Tinjau periode, jumlah baris, nomor resi, identitas nasabah, jenis dokumen, nama file, dan pengguna yang mengunggah.

Source: app/components/underlying.jsx; src/underlying9911.mjs; src/underlying-read9950.mjs; src/domain.mjs; app/components/underlying.jsx
Catatan: DEV96: PDF download of all filtered scoped document metadata (Compliance only), synthetic marker, no content, audited; local domain and serializer tests PASS. Actual browser/PG acceptance NOT_RUN; official format not claimed.
Status policy historis: PARTIAL

## 25-174 — Tinjau Detail Dokumen Underlying Transaksi
Modul: Transaksi underlying | Halaman: 174 | Triase: SIM_RUNTIME_EVIDENCE | Acceptance: NOT_RUN

1. Klik Detail Pada baris dokumen yang ingin diperiksa, klik Detail untuk membuka detail transaksi terkait.
2. Buka tab Dokumen Pada detail transaksi, pilih tab Dokumen untuk melihat seluruh dokumen underlying yang tersedia.
3. Pilih dokumen yang ditinjau Gunakan daftar dokumen untuk memilih Surat Pernyataan, Formulir Underlying, Invoice, KTP, atau dokumen lain yang tersedia.
4. Periksa preview dokumen Tinjau isi file pada area preview dan pastikan dokumen dapat dibaca serta sesuai dengan identitas dan transaksi.

Source: app/components/underlying.jsx; src/underlying9911.mjs; src/underlying-read9950.mjs
Catatan: Audited plain-text preview and SHA-256 binding; no real document vault.
Status policy historis: PARTIAL

## 26-175 — Buka Metode Pembayaran dan Tinjau Ringkasan
Modul: Metode pembayaran | Halaman: 175 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih Metode Pembayaran Pada sidebar, buka Laporan → Metode Pembayaran untuk menampilkan laporan transaksi berdasarkan metode pembayaran.
2. Pilih unit KUPVA BB Gunakan dropdown KUPVA BB untuk menentukan unit pusat atau cabang yang datanya ingin ditampilkan.
3. Tinjau ringkasan pembayaran Periksa Total Transaksi, Total Nominal, Metode Terbanyak, serta persentase penggunaan Tunai dan Transfer Bank.
4. Tinjau daftar transaksi Periksa Waktu, No. Resi, Jenis, Nasabah, Metode Pembayaran, Total Rupiah, Status, Operator, serta aksi Detail.

Source: src/report15.mjs; src/report-drilldown53.mjs; app/components/operations.jsx; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Payment legs and filter; verify actual vs allocation, detail and export. Historical step-specific note: Selected payment legs separate from whole transactions; new filter PG/browser pending.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 26-176 — Filter Laporan Metode Pembayaran
Modul: Metode pembayaran | Halaman: 176 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Filter Klik tombol Filter untuk membuka panel Filter Laporan Metode Pembayaran di sisi kanan halaman.
2. Tentukan periode laporan Isi Tanggal dari dan Tanggal sampai sesuai rentang transaksi yang ingin ditampilkan.
3. Pilih kriteria transaksi Pilih Jenis transaksi, Metode pembayaran, dan Status sesuai kebutuhan laporan.
4. Terapkan atau Reset Klik Terapkan untuk menjalankan filter. Gunakan Reset untuk mengembalikan seluruh kriteria ke kondisi awal.

Source: src/report15.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Payment legs and filter; verify actual vs allocation, detail and export. Historical step-specific note: Selected payment legs separate from whole transactions; new filter PG/browser pending.
Status policy historis: PARTIAL

## 26-177 — Ekspor Laporan Metode Pembayaran ke Excel
Modul: Metode pembayaran | Halaman: 177 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan unit KUPVA BB, periode, pencarian, dan filter sudah sesuai dengan data yang ingin diekspor.
2. Klik Excel Klik tombol Excel pada bagian kanan atas halaman Metode Pembayaran.
3. Buka file hasil ekspor Buka file Excel yang terunduh untuk melihat data laporan dalam format spreadsheet.
4. Periksa isi laporan Tinjau Waktu, No. Resi, Jenis, Nasabah, Metode Pembayaran, Total Rupiah, Status, dan Operator.

Source: src/report15.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Payment legs and filter; verify actual vs allocation, detail and export. Historical step-specific note: Selected payment legs separate from whole transactions; new filter PG/browser pending.
Status policy historis: PARTIAL

## 26-178 — Ekspor Laporan Metode Pembayaran ke PDF
Modul: Metode pembayaran | Halaman: 178 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan periode, dan filter sudah sesuai sebelum membuat laporan PDF.
2. Klik PDF Klik tombol PDF pada bagian kanan atas halaman Metode Pembayaran.
3. Buka laporan PDF Sistem membuat laporan PDF sesuai parameter yang digunakan dan menampilkannya pada browser atau file hasil unduhan.
4. Periksa halaman laporan Tinjau periode, jumlah baris, nomor resi, jenis transaksi, nasabah, metode pembayaran, total rupiah, status, dan operator.

Source: src/report15.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Payment legs and filter; verify actual vs allocation, detail and export. Historical step-specific note: Selected payment legs separate from whole transactions; new filter PG/browser pending.
Status policy historis: PARTIAL

## 26-179 — Tinjau Detail Transaksi Metode Pembayaran
Modul: Metode pembayaran | Halaman: 179 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Detail Pada baris transaksi yang ingin diperiksa, klik Detail untuk membuka informasi transaksi terkait.
2. Periksa identitas transaksi Tinjau nama nasabah, nomor resi, waktu transaksi, KUPVA BB, Cabang, Total IDR, Kurs, dan Status pada panel kiri.
3. Tinjau rincian valas Periksa Mata uang, Pecahan, Lembar, Nilai Valas, Kurs, dan Subtotal IDR pada bagian Ringkasan.
4. Periksa informasi pembayaran Tinjau Sumber dana, Tujuan penggunaan, Pembayaran, serta panel Perhatian apabila terdapat indikator compliance.

Source: src/report15.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Payment legs and filter; verify actual vs allocation, detail and export. Historical step-specific note: Selected payment legs separate from whole transactions; new filter PG/browser pending.
Status policy historis: PARTIAL

## 27-180 — Buka Pelaporan SIPESAT dan Tinjau Data
Modul: SIPESAT | Halaman: 180 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Pilih menu Pelaporan SIPESAT Pada sidebar, buka Laporan →Pelaporan SIPESAT untuk menampilkan Data SIPESAT.
2. Tinjau informasi laporan Perhatikan keterangan bahwa data berisi nasabah baru terdaftar dengan format pelaporan SIPESAT.
3. Tinjau parameter periode Periksa field Dari tanggal daftar dan Sampai tanggal daftar sebagai dasar rentang data yang ditampilkan.
4. Tinjau daftar nasabah Periksa ID PJK, Kode Nasabah, Nama Nasabah, Tempat/Tanggal Lahir, Alamat, dan No. KTP pada tabel.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx
Catatan: Synthetic CIF metadata preview; AML export disabled, no official identity export. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 27-181 — Pilih Tanggal Awal Pendaftaran Nasabah
Modul: SIPESAT | Halaman: 181 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Klik Dari tanggal daftar Klik field atau ikon kalender pada Dari tanggal daftar untuk membuka pilihan tanggal.
2. Pilih bulan dan tahun Gunakan navigasi kalender untuk menuju bulan dan tahun awal periode yang diperlukan.
3. Pilih tanggal awal Klik tanggal yang akan digunakan sebagai batas awal data nasabah baru terdaftar.
4. Periksa nilai tanggal Pastikan tanggal yang dipilih sudah tampil pada field Dari tanggal daftar sebelum melanjutkan.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx
Catatan: Synthetic CIF metadata preview; AML export disabled, no official identity export. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 27-182 — Pilih Tanggal Akhir dan Tampilkan Data SIPESAT
Modul: SIPESAT | Halaman: 182 | Triase: SIM_WITH_POLICY_LIMIT | Acceptance: NOT_RUN

1. Klik Sampai tanggal daftar Klik field atau ikon kalender pada Sampai tanggal daftar untuk membuka pilihan tanggal.
2. Pilih tanggal akhir Tentukan tanggal yang akan digunakan sebagai batas akhir periode pendaftaran nasabah.
3. Periksa rentang tanggal Pastikan tanggal awal dan tanggal akhir sudah sesuai dengan periode pelaporan yang dibutuhkan.
4. Klik Tampilkan Klik Tampilkan agar sistem memuat Data SIPESAT berdasarkan rentang tanggal yang telah dipilih.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx
Catatan: Synthetic CIF metadata preview; AML export disabled, no official identity export. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance.
Status policy historis: POLICY_BLOCKED

## 27-183 — Ekspor Data SIPESAT ke Excel
Modul: SIPESAT | Halaman: 183 | Triase: IMPLEMENTED_SIM_LOCAL | Acceptance: NOT_RUN

1. Siapkan periode laporan Pastikan Dari tanggal daftar dan Sampai tanggal daftar sudah sesuai, lalu tampilkan data yang diperlukan.
2. Klik Export Excel Klik tombol Export Excel pada bagian atas halaman Data SIPESAT.
3. Buka file hasil ekspor Buka file Excel yang terunduh untuk melihat data nasabah dalam format spreadsheet.
4. Periksa isi file Tinjau idpjk, kode nasabah, nama nasabah, tempat/tanggal lahir, alamat, no. KTP, dan nomor identitas lain.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/operations.jsx
Catatan: DEV98: snapshot-scoped watermarked synthetic XLSX/PDF practice export, audited, role and scope checked. Official format, complete SINTA columns and submission not approved; actual browser and PostgreSQL acceptance pending.
Status policy historis: POLICY_BLOCKED

## 28-184 — Buka Transaksi per Pecahan dan Tinjau Rekap
Modul: Transaksi per pecahan | Halaman: 184 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Transaksi per Pecahan Pada sidebar, buka Laporan →Transaksi per Pecahan untuk menampilkan rekap per denominasi.
2. Pilih unit KUPVA BB Gunakan dropdown KUPVA BB untuk menentukan unit pusat atau cabang yang ingin ditinjau.
3. Tinjau rekap per pecahan Periksa mata uang, pecahan, jumlah transaksi, lembar, nilai valas, serta total rupiah.
4. Gunakan fitur laporan Gunakan Cari, Filter, Excel, PDF, atau Detail sesuai kebutuhan pemeriksaan laporan.

Source: src/report-detail.mjs; src/report-drilldown53.mjs; app/components/operations.jsx; src/report-stock-read9928.mjs; src/report-integrity9954.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. Historical step-specific note: Selected denomination lines and unique transaction counts; new filter PG/browser pending.
Status policy historis: PARTIAL

RC136: report client rejects duplicate/empty columns, unsafe or non-scalar cells; stored report checks actual and selected metrics against submitted amount. Runtime acceptance pending.

## 28-185 — Filter Data Transaksi per Pecahan
Modul: Transaksi per pecahan | Halaman: 185 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Filter Klik tombol Filter untuk membuka panel Filter Transaksi per Pecahan di sisi kanan halaman.
2. Tentukan periode laporan Isi Tanggal dari dan Tanggal sampai sesuai rentang transaksi yang ingin ditampilkan.
3. Pilih jenis dan mata uang Pilih Jenis transaksi dan Mata uang untuk mempersempit rekap sesuai kebutuhan.
4. Pilih pecahan dan terapkan Pilih Pecahan bila diperlukan, lalu klik Terapkan. Gunakan Reset untuk menghapus filter.

Source: src/report-detail.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. Historical step-specific note: Selected denomination lines and unique transaction counts; new filter PG/browser pending.
Status policy historis: PARTIAL

## 28-186 — Ekspor Transaksi per Pecahan ke Excel
Modul: Transaksi per pecahan | Halaman: 186 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan unit KUPVA BB, periode, pencarian, dan filter sudah sesuai dengan data yang diperlukan.
2. Klik Excel Klik tombol Excel pada bagian kanan atas halaman Transaksi per Pecahan.
3. Buka file hasil ekspor Buka file Excel yang terunduh untuk melihat rekap transaksi dalam format spreadsheet.
4. Periksa isi laporan Tinjau mata uang, pecahan, jumlah transaksi, lembar, nilai valas, dan nilai rupiah BNS/BNB.

Source: src/report-detail.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. Historical step-specific note: Selected denomination lines and unique transaction counts; new filter PG/browser pending.
Status policy historis: PARTIAL

## 28-187 — Ekspor Transaksi per Pecahan ke PDF
Modul: Transaksi per pecahan | Halaman: 187 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Siapkan data laporan Pastikan periode, dan filter sudah sesuai sebelum membuat laporan PDF.
2. Klik PDF Klik tombol PDF pada bagian kanan atas halaman Transaksi per Pecahan.
3. Buka laporan PDF Sistem membuat laporan PDF sesuai parameter yang digunakan dan menampilkannya pada browser.
4. Periksa isi laporan Tinjau periode, jumlah baris, mata uang, pecahan, lembar, nilai valas, dan total rupiah.

Source: src/report-detail.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. Historical step-specific note: Selected denomination lines and unique transaction counts; new filter PG/browser pending.
Status policy historis: PARTIAL

## 28-188 — Tinjau Detail Transaksi per Pecahan
Modul: Transaksi per pecahan | Halaman: 188 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Detail Pada baris mata uang dan pecahan yang ingin diperiksa, klik Detail untuk membuka rincian.
2. Periksa ringkasan pecahan Tinjau Jumlah Trx, Jumlah Lembar, Total Valas, Total Rupiah, dan Periode.
3. Tinjau identitas pecahan Periksa Mata uang dan Pecahan pada bagian Ringkasan Pecahan.
4. Periksa rincian transaksi Tinjau Waktu, No. Resi, Jenis, Harga, Lembar, Nilai Valas, dan Subtotal tiap transaksi.

Source: src/report-detail.mjs; src/report-drilldown53.mjs; app/components/operations.jsx
Catatan: Denomination filtered lines, unique counts and detail; verify XLSX/PDF exact columns. Historical step-specific note: Selected denomination lines and unique transaction counts; new filter PG/browser pending.
Status policy historis: PARTIAL

## 29-189 — Buka dan Tinjau Laporan Kegiatan Usaha
Modul: LKU | Halaman: 189 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Pilih Laporan Kegiatan Usaha Pada sidebar, buka Laporan → Laporan Kegiatan Usaha untuk menampilkan daftar LKU bulanan.
2. Periksa Tahun laporan Pastikan tahun laporan yang aktif sudah sesuai dengan periode yang ingin ditinjau.
3. Tinjau daftar bulanan Periksa Periode, Mata uang, Frekuensi transaksi, Total transaksi valas, Total transaksi rupiah, Status, dan Aksi.
4. Gunakan aksi sesuai kebutuhan Klik View atau buka pilihan aksi pada bulan yang sudah memiliki data untuk melihat atau mengelola LKU.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-year.test.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-scope104.test.mjs
Catatan: Read-only 12-month summary, not monthly LKU editor or per-valuta data entry; official schema not approved. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance. DEV98 adds monthly unit editor separately; annual list does not yet show saved draft status/action per month. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: 12-month unit-specific register, scoped per-currency handed-over totals and draft version, direct edit action. Four local tests pass; browser not run. All-unit aggregation, filter reset and official field definitions remain open. | Build 0.99.104 adds all-unit grouped annual registers with per-branch draft status, exact per-currency totals and branch-specific drilldown. Local tests pass; browser acceptance pending.
Status policy historis: POLICY_BLOCKED

## 29-190 — Pilih Tahun Laporan Kegiatan Usaha
Modul: LKU | Halaman: 190 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Klik Tahun laporan Klik field Tahun laporan atau ikon kalender untuk membuka daftar tahun.
2. Pilih tahun yang diperlukan Pilih tahun sesuai periode LKU yang ingin ditampilkan.
3. Klik Tampilkan Klik Tampilkan agar sistem memuat daftar bulan pada tahun yang dipilih.
4. Periksa hasil daftar Pastikan Januari sampai Desember dan data transaksi pada tahun tersebut tampil sesuai kebutuhan.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-year.test.mjs
Catatan: Read-only 12-month summary, not monthly LKU editor or per-valuta data entry; official schema not approved. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance. DEV98 adds monthly unit editor separately; annual list does not yet show saved draft status/action per month. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: 12-month unit-specific register, scoped per-currency handed-over totals and draft version, direct edit action. Four local tests pass; browser not run. All-unit aggregation, filter reset and official field definitions remain open.
Status policy historis: POLICY_BLOCKED

## 29-191 — Filter Laporan Kegiatan Usaha berdasarkan Unit
Modul: LKU | Halaman: 191 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Klik Filter Klik tombol Filter untuk membuka panel Filter Kegiatan Usaha di sisi kanan halaman.
2. Pilih Unit / cabang Tentukan unit atau cabang KUPVA BB yang ingin digunakan sebagai cakupan laporan.
3. Klik Terapkan Klik Terapkan untuk memuat LKU sesuai unit/cabang yang dipilih.
4. Gunakan Reset bila diperlukan Klik Reset untuk mengembalikan filter ke cakupan awal atau seluruh unit yang tersedia.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-year.test.mjs; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-scope104.test.mjs
Catatan: Read-only 12-month summary, not monthly LKU editor or per-valuta data entry; official schema not approved. Historical step-specific note: Policy decision required; synthetic behavior is not official acceptance. DEV98 adds monthly unit editor separately; annual list does not yet show saved draft status/action per month. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: 12-month unit-specific register, scoped per-currency handed-over totals and draft version, direct edit action. Four local tests pass; browser not run. All-unit aggregation, filter reset and official field definitions remain open. | Build 0.99.104 adds explicit all-unit scope and filter reset to current year/all authorized branches. No cross-tenant widening; grouped unit tables rather than consolidated totals. Local tests pass; browser acceptance pending.
Status policy historis: POLICY_BLOCKED

## 29-192 — Buat atau Edit Data LKU Bulanan
Modul: LKU | Halaman: 192 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Buka aksi Buat/Edit Pada bulan yang akan dikelola, buka aksi Buat/Edit untuk menampilkan form LKU.
2. Periksa saldo awal valas Bandingkan Saldo Awal Valas (Generated) dengan field Saldo Awal Valas (input).
3. Isi Pembelian Valas Masukkan nilai Pembelian Valas pada masing- masing valuta sesuai data laporan bulanan.
4. Klik Simpan Setelah seluruh nilai diperiksa, klik Simpan untuk menyimpan data sebagai draft LKU bulan tersebut.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; migrations/0019_beta_lku_drafts.sql; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-scope104.test.mjs; src/lku-opening108.mjs; tests/beta-lku-opening108.test.mjs; src/stock-chain9964.mjs
Catatan: DEV98: monthly branch/currency draft editor, generated physical handover volumes, explicit manual opening/purchase/sale, detail rows, optimistic version and source hash. Historical generated opening, complete official schema and runtime acceptance pending. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: compact adjacent generated/input cells; annual row opens existing editor. Opening generated remains unavailable; no fabricated historical balance. | Build 0.99.104 shows previous consecutive month draft closing and version as unverified advisory reference, not generated opening. Manual input remains required; verified historical opening not implemented. | Build 0.99.108: generated physical FC opening is now reconstructed from pre-month WIB recorded snapshots only if all scoped currency positions have consistent chains through current inventory and no unresolved transfers across cutoff. Missing/invalid evidence remains null with reason; manual input and official regulatory acceptance remain separate. Local tests only; runtime acceptance pending.
Status policy historis: POLICY_BLOCKED

## 29-193 — Tinjau Detail Transaksi Bulanan pada LKU
Modul: LKU | Halaman: 193 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Buka detail transaksi Pada data bulan yang tersedia, buka Detail transaksi untuk melihat transaksi pembentuk laporan.
2. Tinjau waktu dan nomor resi Periksa Waktu dan No. Resi pada setiap transaksi yang masuk ke periode tersebut.
3. Periksa jenis dan status Tinjau Jenis transaksi, Status, Valuta, dan Volume untuk memastikan data sesuai.
4. Tutup setelah selesai Setelah pemeriksaan selesai, klik Tutup untuk kembali ke daftar Laporan Kegiatan Usaha.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; migrations/0019_beta_lku_drafts.sql
Catatan: DEV98: monthly branch/currency draft editor, generated physical handover volumes, explicit manual opening/purchase/sale, detail rows, optimistic version and source hash. Historical generated opening, complete official schema and runtime acceptance pending. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: compact adjacent generated/input cells; annual row opens existing editor. Opening generated remains unavailable; no fabricated historical balance.
Status policy historis: POLICY_BLOCKED

## 29-194 — Lengkapi Data per Valuta pada LKU
Modul: LKU | Halaman: 194 | Triase: PARTIAL_NEW_LOCAL | Acceptance: NOT_RUN

1. Periksa daftar valuta Pastikan seluruh valuta yang perlu dilaporkan sudah tampil pada form Buat/Edit LKU.
2. Isi Saldo Awal Valas Sesuaikan Saldo Awal Valas (input) apabila diperlukan berdasarkan data yang telah diverifikasi.
3. Isi Pembelian Valas Masukkan jumlah pembelian valas per valuta dan gunakan scroll untuk meninjau kolom lain bila tersedia.
4. Simpan hasil pengisian Klik Simpan setelah seluruh angka per valuta sudah lengkap dan benar.

Source: src/operations.mjs; src/report-detail.mjs; app/components/operations.jsx; src/beta-reports9998.mjs; app/components/beta-lku.jsx; migrations/0019_beta_lku_drafts.sql; src/beta-reports9998.mjs; src/beta-report-client9998.mjs; app/components/beta-lku.jsx; tests/beta-lku-scope104.test.mjs
Catatan: DEV98: monthly branch/currency draft editor, generated physical handover volumes, explicit manual opening/purchase/sale, detail rows, optimistic version and source hash. Historical generated opening, complete official schema and runtime acceptance pending. | DEV 0.99.98 Windows: LKU POST 500, migration 0019 omitted. DEV 0.99.99: ordered migration discovery and replay-safe canonical constraint; local tests pass, PG/browser retest required. | Alpha 2: compact adjacent generated/input cells; annual row opens existing editor. Opening generated remains unavailable; no fabricated historical balance. | Build 0.99.104 shows previous draft closing per matching currency; never auto-fills or revises existing draft. Verified opening and official schema remain open.
Status policy historis: POLICY_BLOCKED

## 30-196 — Buka dan Tinjau Beranda Admin KUPVA BB
Modul: Beranda admin | Halaman: 196 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Beranda Admin KUPVA BB Pada sidebar, buka Beranda →Beranda Admin KUPVA BB untuk menampilkan dashboard utama Admin.
2. Tinjau informasi pada banner Periksa nama pengguna, tanggal, KUPVA BB Saya, waktu, serta status sumber data yang tampil di bagian atas.
3. Periksa Informasi KUPVA BB Tinjau nama, kode, kode hierarki, NPWP, telepon, email, website, alamat, kode pos, wilayah, dan informasi pengawas.
4. Lanjutkan ke ringkasan dashboard Scroll halaman untuk melihat ringkasan transaksi, analisis, aksi cepat, performa cabang, tren, dan informasi terbaru.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-admin125.mjs; tests/beta-dashboard-admin125.test.mjs; tests/beta-p2-freeze137.test.mjs
Catatan: RC125 central admin company metadata projection (nine allowlisted fields); missing fields explicit; restricted admin receives no central company profile. Exact SINTA identifiers (NPWP, hierarchy, postcode) and banner parity remain open. Previous: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: Role dashboard and exact currency ranking; visual and calendar parity pending.
Status policy historis: PARTIAL

RC137: RC137 central dashboard displays saved company profile correctly; legacy fallback retained. Runtime acceptance pending.

## 30-197 — Atur Periode dan Tinjau Ringkasan Transaksi
Modul: Beranda admin | Halaman: 197 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Atur Periode, Tanggal, dan Cakupan cabang Pilih periode yang diperlukan, tentukan tanggal, serta pilih cakupan cabang yang ingin diringkas pada dashboard.
2. Klik Refresh Klik Refresh untuk memuat ulang data dashboard sesuai parameter periode dan cakupan yang telah dipilih.
3. Tinjau Informasi Transaksi Periksa jumlah dan nilai transaksi, akumulasi periode berjalan, serta Kurs Jual USD dan Kurs Beli USD.
4. Tinjau Analisis Transaksi Periksa nasabah baru, Threshold, TKT, TKM, PEP, nilai transaksi terkait, serta transaksi threshold tanpa underlying.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-scope123.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-scope123.test.mjs; src/dashboard-insights124.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-insights124.test.mjs
Catatan: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: Role dashboard and exact currency ranking; visual and calendar parity pending. | RC122 Admin defaults to trailing WIB calendar period 7/14/30, preserves active-day mode; total/count/IDR for chart scope. Custom date and branch selection on Admin dashboard and period-bound compliance/FX KPIs still not supplied. | RC123: Admin custom period 1–30 WIB days, authorized branch selection, explicit refresh/reset, same-length preceding period growth (undefined for zero prior or invalid/future records), top currencies scoped to custom filter. Original dashboard remains separate. Browser/PG/manual acceptance pending; period-specific USD rates and full currency concentration insights not completed. RC124: weighted observed USD BNS/BNB rates by scoped submitted transaction lines, exact integer arithmetic; not period-specific master quote or official rate. Dashboard compliance overview still pending.
Status policy historis: PARTIAL

## 30-198 — Gunakan Aksi Cepat Admin
Modul: Beranda admin | Halaman: 198 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Kelola User dan Kelola Cabang Gunakan Kelola User untuk menuju pengelolaan pengguna dan Kelola Cabang untuk membuka pengelolaan unit cabang.
2. Buka Persediaan UKA Klik Persediaan UKA untuk menuju pengelolaan persediaan atau stok valas sesuai unit yang dikelola.
3. Buka Harga / Kurs Klik Harga / Kurs untuk menuju pengaturan harga beli dan harga jual valas pada menu operasional.
4. Buka Laporan atau Approval Gunakan Laporan untuk menuju modul pelaporan dan Approval untuk membuka proses review/persetujuan yang tersedia.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-admin125.mjs; tests/beta-dashboard-admin125.test.mjs
Catatan: RC125 adds stock, reports and monitoring shortcuts using existing permitted workspace routes. Separate user and branch shortcuts and approval role distinction require acceptance; Admin does not get approval permission. Previous: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role.
Status policy historis: PARTIAL

## 30-199 — Tinjau Tren Jumlah Transaksi Harian
Modul: Beranda admin | Halaman: 199 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa indikator 30 hari Tinjau Total Transaksi 30 Hari, Rata-rata Transaksi Harian, Transaksi Tertinggi, dan Transaksi Terendah.
2. Baca grafik jumlah transaksi Gunakan grafik untuk membandingkan tren BNB, BNS, dan Total Transaksi dari hari ke hari.
3. Arahkan pointer ke titik grafik Arahkan pointer pada titik tertentu untuk melihat tanggal serta jumlah BNB, BNS, dan total transaksi pada hari tersebut.
4. Tinjau insight tren Baca ringkasan kenaikan/penurunan, puncak transaksi, dan kondisi transaksi pada akhir periode.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-scope123.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-scope123.test.mjs
Catatan: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: Role dashboard and exact currency ranking; visual and calendar parity pending. | RC122 count chart BNS/BNB and total for consecutive calendar days, zero days, selected-day accessible inspection, count avg and extrema. Local tests passed; runtime and growth insight pending. | RC123: Admin custom period 1–30 WIB days, authorized branch selection, explicit refresh/reset, same-length preceding period growth (undefined for zero prior or invalid/future records), top currencies scoped to custom filter. Original dashboard remains separate. Browser/PG/manual acceptance pending; period-specific USD rates and full currency concentration insights not completed.
Status policy historis: PARTIAL

## 30-200 — Tinjau Tren Nilai Transaksi dan Analisis Mata Uang
Modul: Beranda admin | Halaman: 200 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa indikator nilai transaksi Tinjau Total Nilai Transaksi, Rata-rata Nilai Harian, Nilai Tertinggi, dan Nilai Terendah pada periode 30 hari.
2. Baca grafik nilai transaksi Bandingkan Nilai BNB, Nilai BNS, dan Total Nilai untuk melihat perubahan nilai transaksi dari hari ke hari.
3. Tinjau insight nilai transaksi Periksa informasi peningkatan nilai, kontribusi BNS/BNB, serta puncak nilai transaksi pada periode.
4. Tinjau Analisis Tren Mata Uang Periksa mata uang dominan, nilai total, growth, tren harian per mata uang, serta komposisi total nilai per mata uang.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-scope123.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-scope123.test.mjs; src/dashboard-insights124.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-insights124.test.mjs
Catatan: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: Role dashboard and exact currency ranking; visual and calendar parity pending. | RC122 exact IDR daily total and direction split, rounded daily average and min/max, calendar-scoped top currencies. Growth and per-currency trend remain partial; runtime pending. | RC123: Admin custom period 1–30 WIB days, authorized branch selection, explicit refresh/reset, same-length preceding period growth (undefined for zero prior or invalid/future records), top currencies scoped to custom filter. Original dashboard remains separate. Browser/PG/manual acceptance pending; period-specific USD rates and full currency concentration insights not completed. RC124: selected-scope currency share, prior period growth and daily currency amounts including zero days; reconciliation of currency lines against total IDR per date. Browser acceptance pending.
Status policy historis: PARTIAL

## 30-201 — Analisis 10 Mata Uang Terbesar
Modul: Beranda admin | Halaman: 201 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Lihat Angka Total Cari nilai keseluruhan transaksi di bagian atas, yaitu sebesar Rp 488,5 Miliar.
2. Cari Pemimpin Pasar Lihat mata uang terbesar yang paling mendominasi, yaitu USD dengan porsi 38,2% (Rp 186,5 Miliar)..
3. Urutkan Tiga Besar • Gabungkan tiga mata uang teratas (USD, SGD, EUR). • Ketiganya langsung menguasai 71,4% dari seluruh transaksi.
4. Kelompokkan Sisa Mata Uangca Berita Terbaru • Baca sisa 7 mata uang lainnya dari grafik batang (AUD hingga THB). • Nilai transaksi mereka jauh lebih kecil, masing-masing di bawah 10%. .

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-scope123.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-scope123.test.mjs; src/dashboard-insights124.mjs; app/components/dashboard-scope.jsx; tests/beta-dashboard-insights124.test.mjs
Catatan: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: Role dashboard and exact currency ranking; visual and calendar parity pending. | RC122 top-10 follows same selected WIB calendar as chart; existing currency sums retained. Share/growth/visual acceptance still pending. | RC123: Admin custom period 1–30 WIB days, authorized branch selection, explicit refresh/reset, same-length preceding period growth (undefined for zero prior or invalid/future records), top currencies scoped to custom filter. Original dashboard remains separate. Browser/PG/manual acceptance pending; period-specific USD rates and full currency concentration insights not completed. RC124: top-ten share against all currencies, top-three share and outside-top-ten nominal; denominator zero or inconsistent lines show unavailable. Browser acceptance pending.
Status policy historis: PARTIAL

## 30-202 — Tinjau Monitoring dan Informasi Terbaru
Modul: Beranda admin | Halaman: 202 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa Screening / threshold / underlying terbaru Tinjau Waktu, Jenis, Deskripsi, Cabang, dan Status untuk melihat item terbaru yang memerlukan perhatian.
2. Tinjau Aktivitas admin terakhir Gunakan timeline aktivitas untuk melihat tindakan terbaru yang dilakukan Admin KUPVA BB.
3. Baca Pengumuman Terbaru Periksa pengumuman operasional dan informasi penting yang ditampilkan pada kartu Pengumuman Terbaru.
4. Baca Berita Terbaru Tinjau berita atau informasi operasional terbaru dan gunakan Lihat semua apabila ingin membuka daftar lebih lengkap.

Source: src/dashboard-analytics51.mjs; src/dashboard-role.mjs; app/components/workspace-dashboard.jsx; src/dashboard-admin125.mjs; tests/beta-dashboard-admin125.test.mjs; tests/beta-p2-freeze137.test.mjs
Catatan: RC125 scoped recent administration timeline (10 events), timestamp ordering and redacted payload; monitoring and help links. Compliance details remain Compliance-only; screening/threshold/underlying overview and actual announcements/news not implemented. Previous: Role-based KPIs, trends, ranked currencies and quick actions; verify actual route targets and no external announcements. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role.
Status policy historis: PARTIAL

RC137: RC137 document type change appears in redacted timeline; no new Compliance access or official news. Runtime acceptance pending.

## 31-204 — Buka dan Tinjau Dashboard Monitoring Cabang
Modul: Monitoring cabang | Halaman: 204 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Pilih menu Monitoring Cabang Pada sidebar, buka Beranda →Monitoring Cabang untuk menampilkan Dashboard Monitoring Cabang.
2. Tinjau parameter monitoring Periksa field Periode, Tanggal, Cabang, Jenis Transaksi, serta tombol Terapkan yang digunakan untuk mengatur cakupan data.
3. Periksa Ringkasan Cabang Tinjau total transaksi, nilai transaksi, nasabah, threshold, TKT, cabang aktif, pertumbuhan, rata-rata nilai, dan rasio threshold.
4. Kenali fungsi dashboard Gunakan dashboard untuk memantau performa, threshold, TKT, tren transaksi, dan kondisi seluruh cabang KUPVA BB.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx; src/monitor-read9948.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded. | RC113 adds scoped branch activity count, exact average submitted IDR rounded down, and physical handover count. Distinct customer, growth and threshold/TKT measures not implemented in this batch.
Status policy historis: PARTIAL

RC136: SQL monitor rejects duplicate groups, invalid counts and contradictory amounts; client verifies actual <= submitted and reconciliation. PG/browser acceptance pending.

## 31-205 — Pilih Periode Monitoring Cabang
Modul: Monitoring cabang | Halaman: 205 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik field Periode Klik dropdown Periode pada bagian atas Dashboard Monitoring Cabang untuk menampilkan pilihan periode.
2. Pilih periode yang diperlukan Pilih Today, Yesterday, This Week, Last 7 Days, Last Week, atau pilihan periode lain yang tersedia sesuai kebutuhan monitoring.
3. Periksa periode yang dipilih Pastikan nilai Periode sudah sesuai sebelum mengatur tanggal, cabang, dan jenis transaksi.
4. Lanjutkan pengaturan filter Setelah periode ditentukan, lanjutkan dengan memilih tanggal atau filter lain yang diperlukan.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: WIB calendar presets; actual new UI pending.
Status policy historis: PARTIAL

## 31-206 — Pilih Tanggal Monitoring
Modul: Monitoring cabang | Halaman: 206 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik field Tanggal Klik field atau ikon kalender pada Tanggal untuk membuka kalender pemilihan tanggal.
2. Pilih bulan dan tahun Gunakan navigasi kalender untuk menuju bulan dan tahun yang akan digunakan sebagai tanggal monitoring.
3. Pilih tanggal Klik tanggal yang diperlukan pada kalender hingga nilai tanggal tampil pada field Tanggal.
4. Periksa tanggal terpilih Pastikan tanggal yang tampil sudah benar sebelum melanjutkan ke pemilihan cabang dan jenis transaksi.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded.
Status policy historis: PARTIAL

## 31-207 — Pilih Cabang yang Akan Dimonitor
Modul: Monitoring cabang | Halaman: 207 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik field Cabang Klik dropdown Cabang untuk menampilkan daftar unit cabang yang tersedia pada cakupan Admin KUPVA BB.
2. Pilih Semua Cabang bila diperlukan Gunakan Semua Cabang apabila dashboard perlu menampilkan ringkasan seluruh unit cabang.
3. Pilih cabang tertentu Pilih Kuta, Denpasar, Seminyak, Sanur, atau cabang lain yang tersedia apabila monitoring difokuskan pada satu unit.
4. Periksa cabang terpilih Pastikan pilihan cabang sudah sesuai sebelum menentukan Jenis Transaksi dan menerapkan filter.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded.
Status policy historis: PARTIAL

## 31-208 — Pilih Jenis Transaksi dan Terapkan Filter
Modul: Monitoring cabang | Halaman: 208 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Klik Jenis Transaksi Klik dropdown Jenis Transaksi untuk menampilkan pilihan transaksi yang akan dimasukkan ke dashboard.
2. Pilih jenis transaksi Pilih Semua untuk seluruh transaksi, BNB untuk pembelian valas, atau BNS untuk penjualan valas.
3. Periksa seluruh parameter Pastikan Periode, Tanggal, Cabang, dan Jenis Transaksi sudah sesuai dengan kebutuhan monitoring.
4. Klik Terapkan Klik Terapkan agar sistem memuat ulang ringkasan, grafik, dan tabel berdasarkan filter yang telah ditentukan.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx; src/monitor-read9948.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded.
Status policy historis: PARTIAL

RC136: SQL monitor rejects duplicate groups, invalid counts and contradictory amounts; client verifies actual <= submitted and reconciliation. PG/browser acceptance pending.

## 31-209 — Tinjau Performa dan Tren Transaksi Cabang
Modul: Monitoring cabang | Halaman: 209 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Tinjau Top Cabang berdasarkan Jumlah Transaksi Periksa peringkat cabang dengan jumlah transaksi tertinggi pada grafik batang yang tersedia.
2. Tinjau Top Cabang berdasarkan Nilai Transaksi Bandingkan nilai transaksi antar cabang untuk mengenali cabang dengan nominal transaksi terbesar.
3. Periksa komposisi transaksi Tinjau Komposisi Transaksi per Cabang serta Komposisi Threshold vs Normal untuk membaca distribusi aktivitas.
4. Tinjau tren 30 hari Periksa grafik Jumlah Transaksi Harian dan Nilai/Nominal Transaksi Harian untuk melihat perubahan BNB, BNS, dan total.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx; src/monitor-read9948.mjs; tests/beta-p1-consolidation136.test.mjs
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Ranking top 10 count and nominal; direction-separated nominal daily graph and official threshold composition remain open. | RC113 branch summary adds direction counts and handover status. Existing top rankings and daily trends preserved. Threshold/normal composition remains open.
Status policy historis: PARTIAL

RC136: SQL monitor rejects duplicate groups, invalid counts and contradictory amounts; client verifies actual <= submitted and reconciliation. PG/browser acceptance pending.

## 31-210 — Tinjau Status Monitoring dan Cabang Perlu Perhatian
Modul: Monitoring cabang | Halaman: 210 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Buka Status Monitoring Cabang Tinjau tabel monitoring untuk melihat kondisi masing-masing cabang secara terstruktur.
2. Periksa indikator per cabang Periksa Tren, Total Trx, Nilai Trx, Nasabah Threshold, TKT, Last Update, dan Status pada setiap cabang.
3. Tinjau Cabang Perlu Perhatian Periksa panel perhatian untuk melihat cabang dengan threshold tinggi, TKT menumpuk, atau indikator lain yang perlu dipantau.
4. Gunakan status untuk tindak lanjut Prioritaskan cabang dengan status Perlu Perhatian, Risiko Tinggi, atau Perlu Dipantau untuk pemeriksaan lebih lanjut.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx; src/branch-compliance114.mjs; src/branch-compliance-read114.mjs; src/sql-report71.mjs; app/components/operations18.jsx; tests/beta-branch-compliance114.test.mjs
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded. | RC113 displays neutral per-branch activity status and handover counts. These are not risk/compliance grades; threshold and TKT follow-up indicators remain open. | RC114: separate branch Threshold/TKT manual simulation case summary by transaction business date, distinct customers and transactions, linked IDR once per type, open case count, scoped read; no unlinked case amounts, automatic thresholds or compliance ranking. Runtime acceptance pending.
Status policy historis: PARTIAL

## 31-211 — Tinjau Analisa Threshold dan TKT Cabang
Modul: Monitoring cabang | Halaman: 211 | Triase: PARTIAL_STEP_REVIEW | Acceptance: NOT_RUN

1. Periksa indikator utama Tinjau Cabang dengan Threshold Tertinggi, Cabang dengan TKT Tertinggi, dan Cabang Paling Patuh yang ditampilkan sistem.
2. Tinjau tabel analisa cabang Periksa Jumlah Nasabah Threshold, Nilai Threshold, Jumlah TKT, Nilai TKT, dan Status pada setiap cabang.
3. Bandingkan status antar cabang Gunakan status Perlu Perhatian, Risiko Tinggi, Perlu Dipantau, dan Aman untuk membaca tingkat perhatian masing-masing cabang.
4. Tinjau Ringkasan Cepat per Cabang Periksa nilai ringkas dan tren cabang untuk membantu membandingkan perkembangan aktivitas secara cepat.

Source: src/branch-history71.mjs; src/sql-monitor77.mjs; app/components/operations18.jsx; src/branch-compliance114.mjs; src/branch-compliance-read114.mjs; src/sql-report71.mjs; app/components/operations18.jsx; tests/beta-branch-compliance114.test.mjs
Catatan: Scoped branch periods and BNS/BNB trends; verify threshold/TKT candidate view separate from official metrics. Historical step-specific note: No specific evidence association verified in DEV97; review exact UI/API, fields and role. | RC114: separate branch Threshold/TKT manual simulation case summary by transaction business date, distinct customers and transactions, linked IDR once per type, open case count, scoped read; no unlinked case amounts, automatic thresholds or compliance ranking. Runtime acceptance pending.
Status policy historis: PARTIAL
