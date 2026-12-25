# VALORA / FX — DEV 0.6 Parity & Visual Refinement

**Sandbox lokal; data sintetis saja. Dilarang digunakan untuk transaksi nyata.** Lanjutan source DEV 0.5 Import/Reporting/Administration. Next.js full-stack, React, JSON atau PostgreSQL/Drizzle. Origin patch, financial engine, KYC, compliance, shift, maker-checker dan gate D-01–D-20 dipertahankan. Tidak ada Figma, Work, Codex atau layanan berbayar yang dipakai dalam development increment ini.

## 1. Upgrade Windows (JSON lokal, rekomendasi)

1. Hentikan server DEV 0.5 dengan Ctrl+C. Ekstrak ZIP ke folder **baru** `valora-dev-0.6`. Jangan overwrite versi lama. Buka PowerShell di folder yang berisi `package.json`.
2. Jalankan:

```powershell
npm.cmd install
npm.cmd run seed:demo
npm.cmd run dev
```

Jangan gunakan `npm audit fix --force`. Jalankan `npm.cmd install` pada folder baru. Tidak ada dependency baru dibanding DEV 0.5. Buka http://127.0.0.1:3000; health http://127.0.0.1:3000/api/v1/health harus menampilkan version `0.6.0`, mode `SIMULATION_ONLY`, storage `json-single-process` (atau `postgresql` jika dipilih). Biarkan terminal server hidup. `START_VALORA.cmd` juga dapat digunakan setelah dependency tersedia.

### Pertahankan data DEV 0.5 (alternatif seed)

Hentikan server lama; backup seluruh folder `.valora` lama. Jika folder baru belum memiliki data, salin `.valora` lama ke root project DEV 0.6. Contoh PowerShell dari root DEV 0.6:

```powershell
Copy-Item -Path 'D:\download\VALORA_DEV_0.5_Import_Reporting_Administration\valora-dev-0.5\.valora' -Destination '.\.valora' -Recurse
npm.cmd install
npm.cmd run dev
```

Sesuaikan path sesuai lokasi ekstraksi. **Jangan jalankan seed saat membawa data lama.** Jangan jalankan dua server pada dataset JSON yang sama. Koleksi baru diinisialisasi kompatibel, bukan reset saldo. Seed menolak dataset berisi pekerjaan. Untuk migrasi PostgreSQL, lihat bagian 5. Password lama yang pernah diganti tidak di-reset.

Akun demo: `teller-01`, `teller-02`, `manager-01`, `owner-01`, `compliance-01`, `compliance-02`, `admin-01`, `other-01` (tenant B). Password default `ValoraDemo!2026` kecuali dikonfigurasi berbeda. Khusus sandbox, jangan deploy publik.

## 2. QA Automation Kit

Klik dua kali `RUN_QA.cmd`, atau jalankan `npm.cmd run qa`. Runner menggunakan **copy source/dependency fisik pada drive yang sama**, dataset dan port loopback terpisah. Server kerja dapat tetap hidup. QA tidak membaca database atau data operasional kamu. Hasil Windows di `QA_RESULTS/<timestamp>.zip` atau folder timestamp jika kompresi gagal. Upload ZIP terbaru. Browser mencoba Microsoft Edge kemudian Chromium. Jika browser tidak tersedia, jalankan `npx.cmd playwright install chromium` (gratis), lalu ulangi. PostgreSQL diuji terpisah.

Baseline Windows DEV 0.5: 83/83 backend, build dan TypeScript PASS, 86/88 browser checks PASS, 0 console/HTTP errors. Dua FAIL: locator Cabang pada modal Tambah loket, kemudian modal menghalangi logout. DEV 0.6 menambah accessible name eksplisit pada input/select, dialog bernama, locator combobox dalam dialog, dan cleanup Escape setelah tes gagal (FAIL tetap tercatat). Tes admin juga memverifikasi rename loket tanpa mengubah saldo. Tiga skenario browser baru: pencarian menu/aria-current, papan kurs dan filter, inventaris dan overflow; Owner report memilih cabang. Tidak ada pelonggaran assertion, dan tidak diklaim lulus sebelum RUN_QA versi ini. Seluruh skenario lama dipertahankan.

**Styling:** palet V1.6 forest/ivory/mint/gold, grouped sidebar, pencarian menu terbatas role, KPI lebih terstruktur, donut BNS/BNB berbasis volume asli, timestamp WIB, table density, status indicator, toolbar filter, login, wizard, dialogs, report cards dan admin tabs. Tidak ada font CDN. Uji 1680×960 dan 1366×768 di QA Windows. Papan kurs read-only, filter valuta/loket/stok rendah dan audit lokal hanya pada data yang sudah berizin. Gate handover memberi alasan dekat tombol yang nonaktif. Styling baru belum visual UAT aktual.

## 3. Fitur baru: import transaksi

Teller → Import transaksi. Unduh template CSV dinamis atau `public/templates/VALORA-Import-Example.xlsx` (contoh tanggal saat paket dibuat; **ganti business_date ke tanggal bisnis hari ini** sebelum dipakai). CSV UTF-8 dengan comma dan quote; XLSX sheet pertama melalui `read-excel-file/browser`. File max 1 MB, max 500 baris data, header persis template, 30 pecahan per grup. Tidak menerima XLS/XLSM atau file asing. Jangan memasukkan data nasabah riil. API memvalidasi ulang normalized rows.

Kolom (urutan tetap):

```
external_code,business_date,direction,cif,currency,face,grade,pieces,rate,cash_idr,bank_idr,source_funds,purpose
```

Contoh BNB USD100 × 3 × 16250 = Rp4.875.000: isi CIF-DEMO-001, direction BNB, USD, face 100, grade A, pieces 3, rate 16250, cash_idr 4875000, bank_idr 0. Tanggal YYYY-MM-DD. Gunakan integer tanpa separator, dan text untuk angka panjang. Satu external_code = satu transaksi, tiap pecahan satu baris. Ulangi field transaksi dan alokasi total (cash_idr/bank_idr) yang sama pada semua baris grup, **bukan alokasi per baris**. Total alokasi harus sama dengan total grup. Preview menahan CIF tidak aktif/tidak dikenal, master tidak tersedia, kurs berbeda, tanggal invalid, histori dan stok BNS kurang.

Centang konfirmasi sintetis → Preview import → periksa status READY/BLOCKED/DUPLICATE → Konfirmasi/retry grup. Setiap grup valid diproses secara atomik menjadi **draft**, bukan transaksi final; grup gagal tidak menyisakan transaksi parsial. Kode sukses unik dalam tenant lintas batch (termasuk beda loket); retry tidak menduplikasi. Payload konflik pada kode sukses ditolak. Untuk memperbaiki sel salah, buat file/batch baru dengan kode yang sama jika belum sukses; retry batch yang sama cocok untuk kondisi stok/kurs/CIF yang telah berubah. Konfirmasi memvalidasi ulang. Draft hasil import wajib skenario REVIEW + checklist dokumen sintetis, lalu submit biasa dan review oleh aktor lain. Tidak ada bypass reservasi, pembayaran, serah fisik, invoice atau jurnal. Tidak ada historical replay/stock-negative exception aktual. Preview tidak menjamin stok sampai submit; stok baru direservasi pada submit BNS. Ini keputusan implementasi konservatif untuk D-13 yang belum disahkan.

## 4. Laporan dan administrasi

14 definisi katalog total **lintas role**, tidak semuanya tersedia setiap role. Owner hanya agregat; Compliance mengakses katalog AML terbatas; Teller hanya scope loket; Manager cabang; Admin tenant sesuai izin. Preview filter tanggal/jenis untuk data yang relevan, plus filter cabang dalam scope role. Filter cabang divalidasi backend dan berlaku pada data transaksi, stok, kurs, KYC dan AML sesuai laporan. Versi definisi baru 2; snapshot versi lama tidak ditulis ulang. Stok dan kurs adalah snapshot saat ini, bukan histori; tanggal tidak memfilter stok/rate. Transaksi laporan internal mengecualikan DRAFT, ARCHIVED, REJECTED, CANCELLED. PAYMENT adalah baris per leg; DENOMINATION per direction/valuta/pecahan/grade. Total transaksi unik dihitung terpisah. Semua ekspor resmi BLOCKED_POLICY.

| Kode | Implementasi internal/simulasi |
|---|---|
| ALL | Resi, tanggal, jenis, IDR, workflow/payment |
| CONSOLIDATED | Agregat cabang, jumlah unik, BNS/BNB/total |
| SUMMARY | Agregat tanggal bisnis |
| THRESHOLD | Case manual sintetis, bukan evaluasi ambang legal |
| TKT | Case manual TKT |
| TKM | Case manual TKM |
| UKA_STOCK | Fisik, reserved, available saat ini |
| RATES | Kurs master, pecahan, grade, versi saat ini |
| UNDERLYING | Checklist transaksi sintetis, bukan vault dokumen |
| PAYMENT | Alokasi/aktual/sisa tiap leg |
| SIPESAT | Metadata CIF bertanggal daftar; legacy tanpa tanggal tidak direka |
| DENOMINATION | Lembar, volume FC, IDR dan distinct transaction |
| LKU | Ringkasan transaksi 12 bulan satu tahun; belum saldo awal/akhir resmi |
| GOAML | Kandidat case TKT/TKM manual, bukan XML resmi |

Simpan snapshot internal menyimpan parameter, versi definisi, baris, timestamp dan aktor dari data saat simpan. Snapshot immutable dan hanya aktor dengan scope sama dapat membaca ulang. Preview dapat berubah sebelum snapshot dibuat. CSV internal (formula escape) hanya role/laporan yang berizin; AML export terkunci. Pengiriman, acknowledgement dan koreksi regulator belum aktif. Snapshot maksimal 10.000 baris; UI menampilkan 250 baris pertama.

Admin → Pengaturan: tab Pengguna & akses (buat akun Teller/Manager/Owner/Compliance dengan password awal minimal 16 karakter, nonaktif/aktif, cabut sesi; hash tidak dikembalikan; tidak boleh mengubah admin lain/dirinya), Cabang & loket (tambah kode unik, saldo awal kas/stok nol, ubah nama dengan expected_name; kode, saldo dan relasi tidak berubah), Master valuta (tambah pecahan/grade/kurs awal, posisi stok nol), Konfigurasi (nama perusahaan dan tiga identifier terpisah ID PJK SIPESAT, ID organisasi goAML, sandi pelapor LKU, version check). Kode loket unik tenant untuk kompatibilitas API kas lama; perubahan role/scope existing, penghapusan, deaktivasi cabang/master, custom role, invoice template, koneksi regulator belum diaktifkan. Perubahan dicatat audit. Gunakan menu Kurs & harga untuk ubah kurs berversi. Tidak ada pengisian saldo otomatis atau privilege produksi.

## 5. PostgreSQL + Drizzle (opsional; belum diuji aktual)

PostgreSQL 16+ lokal gratis: https://www.postgresql.org/download/windows/. Siapkan DB development terpisah dan role lokal, jangan membuka server ke internet. Backup DB versi lama. Atur `DATABASE_URL` (URL-encode password) pada PowerShell project baru, lalu:

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev06:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_dev06'
npm.cmd run db:migrate
npm.cmd run seed:demo
npm.cmd run dev
```

Buat role dan DB dahulu via pgAdmin atau psql. Untuk membawa data JSON, ganti seed dengan `npm.cmd run db:import -- '.\.valora\demo-state.json'` pada DB kosong; akun/sesi pada salinan import direset sesuai mekanisme lama. Untuk DB existing, backup dahulu lalu `db:migrate` **tanpa seed/import**. Jangan menjalankan versi lama dan baru pada DB yang sama. Migrasi 0001, 0002 (CHECK koleksi KYC/ops diperluas), 0003 (29 proyeksi relasional), 0004 (rekonsiliasi kas immutable; total 30 proyeksi) berurutan; backfill sinkronisasi satu transaksi. JSONB masih sumber kanonis transisional. Proyeksi typed bukan 98 tabel final; jangan edit langsung. Schema `valora_finance` mencakup org, user (tanpa hash), master, transaksi, kas, stok, ledger, KYC, case, import batch/grup dan snapshot. Constraint FK komposit tenant, kode sukses import unik, ledger balance. PostgreSQL aktual, SQL migration, concurrency dan RLS belum terverifikasi. `npm.cmd run test:pg` hanya pada DB disposable yang sudah dimigrasi: set `VALORA_TEST_DATABASE_URL` ke DB test terpisah, jangan arahkan ke DB kerja. Empat integration test SKIP bila variabel belum diatur. Untuk kembali JSON: stop server, `Remove-Item Env:DATABASE_URL`, start ulang. Dataset tidak auto-sync.

## 6. Hasil, seed dan batasan

87/87 tes unit/domain/HTTP lulus di lingkungan pembuat, empat tes tambahan dari DEV 0.5 (filter cabang, scope data master dan CIF, rename unit, proyeksi rekonsiliasi). JSX parse/transpile diagnostics 0; CSS parse PASS; seed 18 transaksi PASS. Seed tetap menjaga 7 nasabah, 11 clearing entries, 2 shift, data KYC/AML, satu batch preview, tiga snapshot dan konfigurasi tenant. Tidak mengarang histori atau laba.

**Belum diverifikasi:** build Next.js DEV 0.6, browser Playwright DEV 0.6, visual rendering penuh, PostgreSQL actual. Lingkungan ini tidak memiliki dependency Next.js terpasang atau database PostgreSQL; Chromium lokal tidak menghasilkan preview dalam batas eksekusi. Empat PG test SKIP. DEV 0.5 parser XLSX dan build sudah terbukti di QA Windows, tetapi tes tersebut bukan hasil DEV 0.6. D-01–D-20 tetap OPEN; official outputs, HPP/GL final, reversal aktual, legal AML, vault, import histori, production auth/security dan full parity masih belum selesai. Tidak ada sign-off produksi.

Rujukan: source ZIP DEV 0.5, laporan QA Windows `2026-12-04T19-18-23-356Z(1).zip`, baseline V1.6 release gate, PRD v0.2 dan technical contracts sebelumnya (baseline, bukan audit ulang semua 211 halaman). Lihat `docs/DEV_0.6_IMPLEMENTATION_STATUS.md`, `docs/test-results.txt`, `docs/postgres-test-status.txt`, `docs/DEV_0.5_README.md`. Legacy `npm.cmd run demo` masih UI DOM lama, bukan UI DEV 0.6; gunakan Next.js.
