# VALORA / FX — DEV 0.12 Enterprise UX & Functional Deepening

**Sandbox lokal; data sintetis saja. Dilarang digunakan untuk transaksi nyata.** Lanjutan source DEV 0.11 Visual Maturity. Next.js full-stack, React, JSON atau PostgreSQL/Drizzle. Origin patch, financial engine, KYC, compliance, shift, maker-checker dan gate D-01–D-20 dipertahankan. Tidak ada Figma, Work, Codex atau layanan berbayar yang dipakai dalam development increment ini.

## 1. Upgrade Windows (JSON lokal, rekomendasi)

1. Hentikan server DEV 0.11 dengan Ctrl+C. Ekstrak ZIP ke folder **baru** `valora-dev-0.12`. Jangan overwrite versi lama. Buka PowerShell di folder yang berisi `package.json`.
2. Jalankan:

```powershell
npm.cmd install
npm.cmd run seed:rich
npm.cmd run dev
```

Jangan gunakan `npm audit fix --force`. Jalankan `npm.cmd install` pada folder baru. Tidak ada dependency baru dibanding DEV 0.11. Buka http://127.0.0.1:3000; health http://127.0.0.1:3000/api/v1/health harus menampilkan version `0.12.0`, mode `SIMULATION_ONLY`, storage `json-single-process` (atau `postgresql` jika dipilih). Biarkan terminal server hidup. `START_VALORA.cmd` juga dapat digunakan setelah dependency tersedia.

### Pertahankan data DEV 0.11 (alternatif seed)

Hentikan server lama; backup seluruh folder `.valora` lama. Jika folder baru belum memiliki data, salin `.valora` lama ke root project DEV 0.12. Contoh PowerShell dari root DEV 0.12:

```powershell
Copy-Item -Path 'D:\download\VALORA_DEV_0.11_Visual_Maturity_Remaining_Feature_Closure\valora-dev-0.11\.valora' -Destination '.\.valora' -Recurse
npm.cmd install
npm.cmd run dev
```

Sesuaikan path sesuai lokasi ekstraksi. **Jangan jalankan seed saat membawa data lama.** Jangan jalankan dua server pada dataset JSON yang sama. Koleksi baru diinisialisasi kompatibel, bukan reset saldo. Seed menolak dataset berisi pekerjaan. Untuk migrasi PostgreSQL, lihat bagian 5. Password lama yang pernah diganti tidak di-reset.

Akun demo: `teller-01`, `teller-02`, `manager-01`, `owner-01`, `compliance-01`, `compliance-02`, `admin-01`, `other-01` (tenant B). Password default `ValoraDemo!2026` kecuali dikonfigurasi berbeda. Khusus sandbox, jangan deploy publik.

### Dataset demo baru

`seed:rich` menghasilkan 84 transaksi historis sintetis selama 14 hari sebelum tanggal bisnis saat seed, melalui domain engine, di JKT/TGR/BKS; lalu 18 transaksi baseline hari ini. BNS/BNB menggunakan settlement, handover, shift, rate version, opening stock/cash dan ledger nyata dalam sandbox. Histori tidak dapat dimasukkan melalui API operasional biasa. Tidak ada laba fiktif. Akun tambahan `teller-tgr` dan `teller-bks` memakai password sintetis `ValoraDemo!2026-seed`. Untuk dataset regresi kecil, gunakan `seed:demo` (18 transaksi) sebagai alternatif, bukan menjalankan keduanya. Keduanya menolak data berisi pekerjaan.

## 2. QA Automation Kit

Klik dua kali `RUN_QA.cmd`, atau jalankan `npm.cmd run qa`. Runner menggunakan **copy source/dependency fisik pada drive yang sama**, dataset dan port loopback terpisah. Server kerja dapat tetap hidup. QA tidak membaca database atau data operasional kamu. Hasil Windows di `QA_RESULTS/<timestamp>.zip` atau folder timestamp jika kompresi gagal. Upload ZIP terbaru. Browser mencoba Microsoft Edge kemudian Chromium. Jika browser tidak tersedia, jalankan `npx.cmd playwright install chromium` (gratis), lalu ulangi. PostgreSQL diuji terpisah.

Baseline Windows DEV 0.11 (ZIP 2026-12-05T08-16-30-137Z): 131/131 backend, 114/116 browser standar + 7/7 rich, build dan TypeScript PASS. DEV 0.12 memperbaiki dua pemeriksaan visual dan menambah satu pemeriksaan browser: 117 standar + 7 rich disiapkan, belum dijalankan.

**Premium UI:** navigasi collapsible desktop, periode grafik hari aktif 7/14/30, customer workspace tiga tab, jurnal show/hide summary, quick actions dan drawer, sorting numerik yang menjaga integer, toast setelah simpan, loading skeleton awal, payment allocation feedback dan sticky summary. Rendering aktual belum diverifikasi.

## 3. Fitur baru: import transaksi

Teller → Import transaksi. Unduh template CSV dinamis atau `public/templates/VALORA-Import-Example.xlsx` (contoh tanggal saat paket dibuat; **ganti business_date ke tanggal bisnis hari ini** sebelum dipakai). CSV UTF-8 dengan comma dan quote; XLSX sheet pertama melalui `read-excel-file/browser`. File max 1 MB, max 500 baris data, header persis template, 30 pecahan per grup. Tidak menerima XLS/XLSM atau file asing. Jangan memasukkan data nasabah riil. API memvalidasi ulang normalized rows.

Kolom (urutan tetap):

```
external_code,business_date,direction,cif,currency,face,grade,pieces,rate,cash_idr,bank_idr,source_funds,purpose
```

Contoh BNB USD100 × 3 × 16250 = Rp4.875.000: isi CIF-DEMO-001, direction BNB, USD, face 100, grade A, pieces 3, rate 16250, cash_idr 4875000, bank_idr 0. Tanggal YYYY-MM-DD. Gunakan integer tanpa separator, dan text untuk angka panjang. Satu external_code = satu transaksi, tiap pecahan satu baris. Ulangi field transaksi dan alokasi total (cash_idr/bank_idr) yang sama pada semua baris grup, **bukan alokasi per baris**. Total alokasi harus sama dengan total grup. Preview menahan CIF tidak aktif/tidak dikenal, master tidak tersedia, kurs berbeda, tanggal invalid, histori dan stok BNS kurang.

Centang konfirmasi sintetis → Preview import → periksa status READY/BLOCKED/DUPLICATE → Konfirmasi/retry grup. Setiap grup valid diproses secara atomik menjadi **draft**, bukan transaksi final; grup gagal tidak menyisakan transaksi parsial. Kode sukses unik dalam tenant lintas batch (termasuk beda loket); retry tidak menduplikasi. Payload konflik pada kode sukses ditolak. Untuk memperbaiki sel salah, buat file/batch baru dengan kode yang sama jika belum sukses; retry batch yang sama cocok untuk kondisi stok/kurs/CIF yang telah berubah. Konfirmasi memvalidasi ulang. Draft hasil import wajib skenario REVIEW + checklist dokumen sintetis, lalu submit biasa dan review oleh aktor lain. Tidak ada bypass reservasi, pembayaran, serah fisik, invoice atau jurnal. Tidak ada historical replay/stock-negative exception aktual. Preview tidak menjamin stok sampai submit; stok baru direservasi pada submit BNS. Ini keputusan implementasi konservatif untuk D-13 yang belum disahkan.

## 4. Laporan dan administrasi

14 definisi katalog total **lintas role**, tidak semuanya tersedia setiap role. Owner hanya agregat; Compliance mengakses katalog AML terbatas; Teller hanya scope loket; Manager cabang; Admin tenant sesuai izin. Preview filter tanggal/jenis untuk data yang relevan, plus filter cabang dalam scope role. Filter cabang divalidasi backend dan berlaku pada data transaksi, stok, kurs, KYC dan AML sesuai laporan. UI memilih definisi rinci v3 secara default; v2 tetap dapat dipilih dan API lama tetap default v2. Snapshot versi lama tidak ditulis ulang. Stok adalah snapshot saat ini; kurs v3 menyertakan riwayat perubahan internal, bukan BI/JISDOR. Transaksi laporan internal mengecualikan DRAFT, ARCHIVED, REJECTED, CANCELLED. PAYMENT adalah baris per leg; DENOMINATION per direction/valuta/pecahan/grade. Total transaksi unik dihitung terpisah. Semua ekspor resmi BLOCKED_POLICY.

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

Simpan snapshot internal menyimpan parameter, versi definisi, baris, timestamp dan aktor dari data saat simpan. Snapshot immutable dan hanya aktor dengan scope sama dapat membaca ulang. Preview dapat berubah sebelum snapshot dibuat. CSV internal (formula escape) hanya role/laporan yang berizin; AML export terkunci. Pengiriman, acknowledgement dan koreksi regulator belum aktif. Snapshot maksimal 10.000 baris. Tabel memakai pagination UI.

Admin → Pengaturan: tab Pengguna & akses (buat akun Teller/Manager/Owner/Compliance dengan password awal minimal 16 karakter, nonaktif/aktif, cabut sesi; hash tidak dikembalikan; tidak boleh mengubah admin lain/dirinya), Cabang & loket (tambah kode unik, saldo awal kas/stok nol, ubah nama dengan expected_name; kode, saldo dan relasi tidak berubah), Master valuta (tambah pecahan/grade/kurs awal, posisi stok nol), Konfigurasi (nama perusahaan dan tiga identifier terpisah ID PJK SIPESAT, ID organisasi goAML, sandi pelapor LKU, version check). Kode loket unik tenant untuk kompatibilitas API kas lama; assignment role/scope akun non-admin kini berversi, menolak perubahan jika pekerjaan aktif masih ada dan mencabut sesi. Template nota teks judul/footer berversi dan dibekukan saat submit; nomor resi tidak berubah. Penghapusan, deaktivasi cabang/master, custom role, reset counter dan koneksi regulator belum diaktifkan. Perubahan dicatat audit. Gunakan menu Kurs & harga untuk ubah kurs berversi. Tidak ada pengisian saldo otomatis atau privilege produksi.

## 5. PostgreSQL + Drizzle (opsional; belum diuji aktual)

PostgreSQL 16+ lokal gratis: https://www.postgresql.org/download/windows/. Siapkan DB development terpisah dan role lokal, jangan membuka server ke internet. Backup DB versi lama. Atur `DATABASE_URL` (URL-encode password) pada PowerShell project baru, lalu:

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev10:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_dev10'
npm.cmd run db:migrate
npm.cmd run seed:demo
npm.cmd run dev
```

Buat role dan DB dahulu via pgAdmin atau psql. Untuk membawa data JSON, ganti seed dengan `npm.cmd run db:import -- '.\.valora\demo-state.json'` pada DB kosong; akun/sesi pada salinan import direset sesuai mekanisme lama. Untuk DB existing, backup dahulu lalu `db:migrate` **tanpa seed/import**. Jangan menjalankan versi lama dan baru pada DB yang sama. Migrasi 0001, 0002 (CHECK koleksi KYC/ops diperluas), 0003 (29 proyeksi relasional), 0004 (rekonsiliasi kas immutable; total 30 proyeksi), 0005 (4 indeks scope dan antrean), 0006 (template nota versi dan kolom assignment/invoice; total 31 proyeksi), 0007 (katalog jenis dokumen dan favorit valuta; total 33 proyeksi), 0008 (CIF import, dokumen, legal, bank; total 37 proyeksi), 0009 (batch stok awal; total 38 proyeksi) berurutan; backfill sinkronisasi satu transaksi. JSONB masih sumber kanonis transisional. Proyeksi typed bukan 98 tabel final; jangan edit langsung. Schema `valora_finance` mencakup org, user (tanpa hash), master, transaksi, kas, stok, ledger, KYC, case, import batch/grup dan snapshot. Constraint FK komposit tenant, kode sukses import unik, ledger balance. PostgreSQL aktual, SQL migration, concurrency dan RLS belum terverifikasi. `npm.cmd run test:pg` hanya pada DB disposable yang sudah dimigrasi: set `VALORA_TEST_DATABASE_URL` ke DB test terpisah, jangan arahkan ke DB kerja. Tujuh integration test SKIP bila variabel belum diatur. Untuk kembali JSON: stop server, `Remove-Item Env:DATABASE_URL`, start ulang. Dataset tidak auto-sync.

### 5A. QA PostgreSQL disposable (Windows, opsional tetapi wajib untuk RC)

Gunakan PostgreSQL lokal gratis; role maintenance dengan hak CREATEDB. Kit tidak menggunakan `DATABASE_URL` kerja. Ia menerima URL loopback ke maintenance database `/postgres`, membuat database bernama acak `valora_qa11_<random>`, menjalankan 9 migration dan 8 integration tests, mengulang migration pada dataset terisi, lalu mencoba menghapus **hanya database baru yang berhasil dibuat oleh proses tersebut**. Jika cleanup gagal, nama DB dilaporkan agar bisa diperiksa manual. Tidak perlu mengisi data kerja. Jangan menjalankan dengan server database produksi. Pastikan role dan database server terisolasi secara lokal. Password URL-encoded; jangan upload URL/credential/backup. PowerShell di folder project:

```powershell
$env:VALORA_PG_QA_ADMIN_URL = 'postgresql://postgres:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/postgres'
$env:VALORA_PG_QA_CONFIRM = 'CREATE_DISPOSABLE_LOCAL_DATABASE'
npm.cmd run qa:pg
Remove-Item Env:VALORA_PG_QA_ADMIN_URL
Remove-Item Env:VALORA_PG_QA_CONFIRM
```

Atau jalankan `RUN_PG_QA.cmd` dari PowerShell yang sama setelah kedua variabel diset. File `QA_PG_RESULTS/<timestamp>/SUMMARY.json` dan `postgres.log` dapat dikirim setelah memeriksa tidak ada credential. Tanpa PostgreSQL, jangan jalankan tahap ini; status tetap NOT_RUN. Kit belum diuji pada server PG nyata. Jangan menggunakan `test:pg` pada data kerja karena tes menulis/mutasi data.

## 6. Security, performance dan backup

- Request JSON dibatasi secara streaming (64 KiB umum / 1 MiB import), media type JSON, query duplikat/berlebihan ditolak, cross-site Fetch Metadata ditolak. Origin patch loopback tetap dipakai; request non-browser tanpa Origin masih boleh dengan autentikasi. Security headers DENY framing, nosniff dan no-referrer; belum CSP lengkap/TLS/MFA/pen-test.
- JSON writer mutex lintas proses, write melalui file sementara unik, fsync file sebelum rename. Jika `STORE_BUSY` (503), ulangi payload dan idempotency key sama setelah periksa status. Jangan menghapus `writer.lock` saat proses VALORA hidup. Jika crash, hentikan SEMUA server/seed/QA yang menunjuk dataset tersebut, backup file data, periksa PID lock dan file state, baru hapus lock manual bila yakin pemilik sudah berhenti. JSON bukan database produksi; tidak menjamin durability direktori/power loss. Tetap gunakan satu server aktif per dataset.
- Login username tak dikenal menggunakan bucket bersama untuk membatasi pertumbuhan map. Per-user throttle dan sesi revocable tetap berlaku. Idempotency scope dan payload conflict tetap dipertahankan; concurrent request sama diuji melalui handler HTTP. Cache key frontend dibersihkan saat pergantian akun. Tidak ada retry otomatis.
- API baru opsional: `GET /api/v1/transactions?page=1&limit=25`, `transactions/archives?page=1&limit=25`, `audit?page=1&limit=25&q=...`; limit 1–100; response `{items,total,page,limit,pages}`. Tanpa parameter page/limit, array legacy tidak berubah. Filter dan permission dahulu, slicing kemudian. Bukan SQL pagination; JSONB decode seluruh state tetap bottleneck. Audit dan ekspor jurnal tidak bocorkan data event mentah. Export jurnal tetap lengkap meski filter berisi page/limit.
- PostgreSQL global lock masih dipertahankan demi konsistensi, lock timeout 5 detik dan statement timeout 30 detik per statement, codec ordering menggunakan rank map. 4 indeks relasional dipertahankan, 38 tabel proyeksi; belum canonical SQL reads atau RLS. Tidak ada benchmark DB nyata.

### Backup/recovery JSON lokal (offline, tidak overwrite)

Backup opsional, bukan langkah instalasi baru. Jika state/backup belum ada, CLI kini memberi petunjuk singkat dan exit code 1 tanpa stack trace. Stop seluruh server dahulu. Pastikan `DATABASE_URL` tidak diset. Backup menyertakan hash password dan data sintetis, tanpa sesi atau throttle. **Jangan upload backup ke chat/QA, simpan privat.** Checksum mendeteksi kerusakan, bukan autentikasi kriptografis/backup terenkripsi. Gunakan hanya backup milik sendiri.

```powershell
npm.cmd run backup:local -- valora-backup-11.json
npm.cmd run backup:verify -- valora-backup-11.json
npm.cmd run backup:restore -- valora-backup-11.json .valora-restored
```

Target restore harus folder baru yang belum ada. Uji pemulihan secara terpisah:

```powershell
$env:VALORA_DATA_DIR = '.valora-restored'
npm.cmd run dev
```

Login ulang, cek health, saldo dan jurnal; hentikan server sebelum kembali ke data lama, `Remove-Item Env:VALORA_DATA_DIR`. File lama tidak diubah. Untuk PostgreSQL gunakan backup native pg_dump/pg_restore pada database uji terpisah; skrip JSON menolak mode PG. Pemulihan PG belum diuji.

## 7. Delta DEV 0.10

- Nasabah (Manager/Admin): tombol Import nasabah → template XLSX atau CSV header `external_ref,label,type,branch`, satu cabang berizin per batch, 1–500 baris / 1 MB. Referensi `DEMO-...` (huruf kapital/digit/tanda hubung), nama diawali `Demo `; jenis nasabah sama dengan master. Preview tidak membuat CIF; konfirmasi membuat CIF auto untuk baris READY, validasi ulang dedupe termasuk CIF arsip dan nama/jenis/cabang. Baris invalid tidak menyimpan nilai mentah. Bukan import profil KYC lengkap; identitas harus melalui pengkinian maker-checker. Batch committed tidak diedit; buat batch baru untuk baris gagal yang telah diperbaiki.
- Ekspor XLSX internal CIF, jurnal dan snapshot laporan via permission/audit yang sama dengan CSV. Sel angka disimpan sebagai **teks** untuk presisi 18 digit dan pencegahan formula injection; bukan workbook resmi SINTA. 14 definisi v2/v3 dan gate AML tetap.
- Nasabah → Profil → KYC & dokumen: lampiran TXT UTF-8 8 KB, baris pertama `DEMO DOCUMENT`, tanpa markup, tanpa nomor identitas asli. Contoh tersedia. Tipe dokumen aktif, referensi DEMO, status review metadata seperti sebelumnya, hash SHA-256, dedupe, scope backend, download audited sebagai file .txt. Konten kanonis JSON/JSONB tidak terenkripsi, backup lokal memuat payload; jangan masukkan data nyata. Bukan vault produksi, PDF/JPG/PNG, OCR, AV atau legal hold.
- Pengaturan → Perizinan & bank: admin dapat menyimpan metadata perizinan dummy berversi (5 referensi dan 5 tanggal), serta bank dummy A/B/C, referensi DEMO, pemilik Demo, Transfer/QRIS/keduanya dan status. Tidak ada rekening bank nyata atau integrasi settlement.
- Dashboard: chart stacked time-series seluruh tanggal aktif, fokus keyboard/tooltip, seri toggle, total periode; bukan kalender 30 hari termasuk hari kosong. Scope dan formula volume unchanged. Manager quick actions; Admin/Compliance mengurangi KPI duplikat; typography, tabel, drawer dan report preview polish.
- Migration 0008: 4 typed projections baru; JSONB tetap sumber kanonis. PG integration kit disposable menambah 1 integration test.

## 8. Delta DEV 0.11 — Visual Maturity & Remaining Feature Closure

- KPI: ikon pindah ke sisi kiri label dalam satu cluster; angka tetap fokus, tinggi dan padding lebih efisien. Styling berlaku pada seluruh `Metric` React.
- Import transaksi/CIF: dropzone selebar container; footer aksi rata kanan, responsif, native file control tetap keyboard accessible. Upload stok awal memakai pola baru. Filter jurnal: grid dua baris desktop, reset dan action cluster, native select dengan chevron SVG berjarak 13px dan padding kanan 41px, focus/hover/disabled states, date picker inset. Sidebar: area nav tersendiri dapat scroll, bantuan/akun tetap reachable. Chart: lebar batang dibatasi 64px, tanggal DD/MM; detail DD/MM/YYYY. Tabel, drawer, workspace dokumen, dashboard dan panel dipoles tanpa dependency baru.
- Inventaris → Import stok awal (Manager/Admin): pilih loket **baru** yang belum punya stok, kas, shift, transaksi, mutasi atau rekonsiliasi. Untuk melihat alur, Admin membuat loket baru dari Pengaturan, lalu Inventaris → Import stok awal. Unduh template XLSX berisi `rate_id,pieces,minimum`; isi lembar positif, minimum 0–100.000, hapus baris yang tidak diisi. CSV/XLSX maksimal 500 baris/1 MB. Preview seluruh batch; commit revalidasi kondisi, scope, fingerprint dan bukti `DEMO-...`; atomik, sekali per loket. Tidak mengubah stok tenant lain, tidak reset, tidak mengubah kas/ledger/HPP. Batch dan audit tersimpan. Ini kontrol yang sengaja berbeda dari SINTA p41–42.
- Worklist review → Detail → Ubah metadata review (Manager/Compliance): sumber dana, tujuan, alasan, dan indikator TKM tambahan opsional; hanya PENDING sebelum realisasi, expected_version dan actor berbeda dari pembuat transaksi. Nominal, kurs, CIF, metode bayar, tanggal bisnis, invoice dan status finansial tetap. TKM bersifat kandidat manual; tidak menghapus flag lama dan tidak mengirim laporan. Case TKM tersedia pada laporan internal Compliance. Keputusan review tetap langkah terpisah.
- Jurnal → Nota ZIP internal (Manager/Admin): filter jurnal yang sama; maksimal 50 nota per batch, hanya pembayaran VERIFIED dan fisik HANDED_OVER pada FINANCIAL_REVIEW. ZIP berisi HTML siap cetak, bukan PDF resmi. Escaping HTML, safe filenames, scope backend dan audit; counter nota tidak berubah. Filter tanggal bisnis, belum jam per transaksi. SINTA p134 memakai PDF dan rentang jam; masih parsial.
- Migration 0009, 38 proyeksi: immutable opening_stock_batches; allowlist migration lama diperluas agar reapply tidak menolak data baru. Backup validasi referensi dan nominal batch stok awal. UKA stock status minimum diselaraskan dengan inventaris. 14 katalog/definisi v2/v3 dan gate tetap dipertahankan; tidak ada klaim implementasi ulang seluruh laporan.

## 9. DEV 0.12 — increment pertama

- QA: assertion dropzone memakai lebar konten dan batas kanan child; pesan diagnostik eksplisit. Selector Jenis dibatasi pada combobox jurnal. UI: toolbar, field, fokus, pagination, tabel numerik rata kanan, heading, dashboard dan report catalog.
- Jurnal: filter review dan serah fisik, validasi enum sebelum pagination, ekspor memakai filter terakhir berhasil diterapkan. Indikator jika filter belum diterapkan. Archive state berubah setelah load berhasil.
- Nota ZIP PDF internal Manager/Admin, maksimal 50 nota eligible VERIFIED + HANDED_OVER + FINANCIAL_REVIEW. HTML lama tetap tersedia. Single PDF tersedia dari data nota berizin. PDF A4 WinAnsi/Latin; karakter unsupported ditolak, gunakan HTML. Bukan format resmi, tidak mengubah counter, kas, stok atau ledger. Audit batch mencatat format. Filter jam belum tersedia.

## 10. Evidence & release blockers

DEV 0.12: 136/136 backend/domain/HTTP PASS (5 baru); JSX syntax transpilation 7/7 PASS; sample PDF parsed/rendered. 124 browser checks (117 standar + 7 rich) prepared NOT_RUN; full Next build/typecheck NOT_RUN (dependencies belum terpasang). 8 PostgreSQL tests SKIP; tidak ada DB uji. Tidak ada perubahan schema; 38 projections tetap. Register 188 baseline masih 18 tersedia, 23 kontrol alternatif, 114 parsial, 33 policy-blocked; audit menyeluruh 114 gap belum dilakukan. 14 laporan, KYC, BNS/BNB dan administrasi dipertahankan, belum semuanya diperdalam. D-01–D-20 OPEN. Data sintetis saja. Jalankan RUN_QA.cmd sebelum pemakaian sandbox.
