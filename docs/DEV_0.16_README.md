# VALORA / FX — DEV 0.16 Customer, KYC & Operational Excellence

**Sandbox lokal, data sintetis saja. Bukan production-ready.** Lanjutan exact source DEV 0.15. JSONB masih kanonis transisional, dengan 38 typed projections. Financial engine, RBAC, origin, D-01–D-20, 14 katalog laporan, KYC dan maker-checker dipertahankan. Tidak ada dependency/schema baru.

**PENTING:** Jangan salin `.env.local` atau backup PostgreSQL dari DEV 0.13 ke DEV 0.16. Bug aliasing snapshot DEV 0.13 dapat menyebabkan data kanonis dan projection berbeda. DB bernama `valora_dev13_*` atau `valora_qa13_*` ditolak oleh adapter dan migration baru. Simpan database lama tanpa perubahan untuk investigasi. Gunakan dataset sintetis baru pada jalur A; jalur B hanya untuk JSON lama yang sudah diperiksa, bukan DB DEV 0.13.

## 1. Instalasi Windows (PostgreSQL-first)

1. Hentikan VALORA versi lama. Ekstrak ZIP ke folder baru `valora-dev-0.16`, jangan overwrite source lama. Node.js 22.9+ dan PostgreSQL lokal sudah terpasang. Di PowerShell folder project:

```powershell
npm.cmd install
```

2. Klik dua kali **SETUP_POSTGRES.cmd**. Masukkan port (default 5432), user maintenance (default postgres), dan password PostgreSQL yang dibuat saat instalasi. Password tidak ditampilkan. Setup membuat database baru bernama acak `valora_dev16_<suffix>`, role login khusus `valora_app16_<suffix>` (bukan superuser, tanpa CREATEDB/CREATEROLE), menjalankan 9 migration, dan menulis konfigurasi `.env.local` privat. Setup menolak env file atau DATABASE_URL yang sudah ada; gunakan folder baru. Jangan unggah `.env.local`. Role app masih pemilik database/schema sandbox, bukan hardening produksi.

3. Pilih **salah satu** jalur berikut, jangan menjalankan seed jika ingin mempertahankan data lama.

### A. Dataset sintetis baru

```powershell
npm.cmd run seed:rich
npm.cmd run dev
```

Atau `START_VALORA.cmd` setelah seed. Health http://127.0.0.1:3000/api/v1/health harus menampilkan `version: 0.16.0`, `storage: postgresql`, `mode: SIMULATION_ONLY`. Jangan jalankan dua server terhadap database yang sama. Seed rich: 102 transaksi, 15 hari bisnis, 3 cabang; 18 transaksi hari ini. `seed:demo` hanya alternatif untuk dataset kecil.

### B. Pertahankan data JSON DEV 0.12

Hentikan SEMUA server lama dan baru yang menunjuk dataset, backup seluruh folder `.valora` lama, pastikan DB tujuan baru hasil setup belum pernah login atau seed. Import mempertahankan hash akun, role, status aktif, counter, perintah idempotensi, transaksi, audit, kas, stok, ledger dan koleksi yang dikenali codec. Sesi dan login limits dibersihkan agar login ulang. Tidak ada reset password akun yang sudah ada. Tidak boleh menggunakan data nyata.

```powershell
New-Item -ItemType Directory -Force .\private-backups
$env:VALORA_PG_TRANSFER_CONFIRM = 'OFFLINE_SYNTHETIC_ONLY'
npm.cmd run db:import -- 'D:\PATH\VALORA_DEV_0.12\.valora\demo-state.json' '.\private-backups\before-import.json'
Remove-Item Env:VALORA_PG_TRANSFER_CONFIRM
npm.cmd run dev
```

Sesuaikan PATH sumber. Import wajib membuat backup baru tanpa overwrite, memperoleh `writer.lock` eksklusif selama pembacaan/transfer, memeriksa source SHA-256, menolak DB non-pristine (termasuk perubahan master/akun), dan membandingkan SHA-256 state normalisasi serta jumlah koleksi setelah roundtrip PostgreSQL. Tidak mengubah file JSON asli. Jika gagal, jangan retry secara membabi buta; simpan laporan, periksa target dan source, gunakan DB baru jika perlu. Verifikasi UI, akun lama, saldo, stok dan jurnal sebelum pemakaian sandbox. Jangan menjalankan seed setelah import. Backup logis mengandung hash akun dan isi data; simpan privat. Jika belum yakin, gunakan jalur A untuk QA terlebih dahulu.

### C. Fallback JSON (opsional)

Gunakan folder ekstraksi terpisah tanpa `.env.local` / DATABASE_URL. Salin `.valora` lama bila ingin membawa data, jangan seed ulang. `START_JSON_SANDBOX.cmd` atau `npm.cmd run dev` (kompatibilitas legacy). Jika konfigurasi PostgreSQL dipilih tetapi koneksi gagal, aplikasi **tidak** diam-diam memakai JSON. Database JSON/PG tidak otomatis sinkron. Untuk data PostgreSQL lama yang sudah ada, backup dahulu; setup otomatis ini hanya membuat database baru, tidak meng-upgrade database existing. 

Akun demo default: teller-01, teller-02, manager-01, owner-01, compliance-01, compliance-02, admin-01, other-01. Password `ValoraDemo!2026` kecuali sudah diubah. Rich seed juga teller-tgr dan teller-bks dengan password sintetis `ValoraDemo!2026-seed`. Jangan deploy publik.

## 2. QA Automation Kit

**Baseline DEV 0.15 Windows** (2026-12-05T09-48-49-492Z): 154/154 backend, 126/126 browser PostgreSQL, 10/10 PG integration, build/typecheck PASS, integrity 38/38, backup/restore PASS. Browser JSON terpisah tidak diberikan. DEV 0.16: 160/160 backend lokal, 128 browser checks dan 11 PG tests disiapkan; actual PG/browser/build/typecheck NOT_RUN.

- `RUN_QA.cmd`: regression JSON, isolated source copy dan port, tanpa `.env.local` atau working DB.
- `RUN_PG_ALL_QA.cmd`: prompt password maintenance secara tersembunyi, menjalankan integration PG dan full-stack PG. Dua DB sementara untuk integration/restore dan dua DB terpisah untuk standard/rich application QA; cleanup hanya database yang baru dibuat runner. Tidak memakai database development. Hasil `QA_PG_RESULTS/<timestamp>`, `QA_RESULTS/<timestamp>.zip` (lihat `storage: postgresql` di SUMMARY), `QA_PG_APP_RESULTS/<timestamp>/SUMMARY.json` untuk lifecycle application. Upload report/screenshot/log setelah memastikan tidak ada credential. Jangan upload `.env.local` atau backup.
- `npm.cmd run qa:pg` dan `npm.cmd run qa:pg:app` juga dapat dijalankan terpisah dengan `VALORA_PG_QA_ADMIN_URL` ke loopback `/postgres`, dan `VALORA_PG_QA_CONFIRM=CREATE_DISPOSABLE_LOCAL_DATABASE`. Password URL-encode. `RUN_PG_ALL_QA.cmd` direkomendasikan agar tidak menuliskan password pada command history.

DEV16 browser (suite 0.15 tidak dilonggarkan): 121 standard + 7 rich disiapkan (128 total); assertion dropzone memakai posisi geometris, bukan nilai CSS serialize `flex-end`/`flow-end`. Jurnal memakai server pagination/sort, summary semua hasil dan export seluruh filter. Full-stack PG runner menjalankan standard dan rich seed, build, health storage PG, suite browser yang sama; hasil unit tetap JSON terisolasi. Bila browser belum tersedia: `npx.cmd playwright install chromium`. Semua tes ini hanya pada sandbox; status NOT_RUN/BLOCKED bukan pass.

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

## 5. PostgreSQL, migrasi dan pemulihan

Setup lokal bagian 1 menggunakan `.env.local`; perintah CLI seed/migrate/import/backup/restore memuat file ini. Environment eksplisit mengambil prioritas. Jangan campur environment versi lama. `db:migrate` menjalankan 0001–0009 dan backfill; gunakan hanya pada database target yang sudah dibackup, jangan bersamaan dengan server aktif. Schema transisional: 38 typed projections, JSONB canonical, global writer lock. Tidak ada migrasi 98 entitas final, RLS atau SQL-native journal query. Server pagination mengurangi payload browser namun masih membaca state kanonis.

### Backup dan restore logis (offline)

```powershell
New-Item -ItemType Directory -Force .\private-backups
$env:VALORA_PG_TRANSFER_CONFIRM = 'OFFLINE_SYNTHETIC_ONLY'
npm.cmd run db:backup -- '.\private-backups\valora-014.json'
npm.cmd run db:verify -- '.\private-backups\valora-014.json'
Remove-Item Env:VALORA_PG_TRANSFER_CONFIRM
```

Backup memuat data kanonis tervalidasi, checksum, tanpa sesi aktif; bukan backup native pg_dump. Simpan privat, tidak terenkripsi oleh aplikasi. Restore hanya ke DB baru yang dibuat setup pada **folder project baru**, belum seed/login. Salin backup privat ke folder tersebut, kemudian:

```powershell
$env:VALORA_PG_TRANSFER_CONFIRM = 'OFFLINE_SYNTHETIC_ONLY'
npm.cmd run db:restore -- '.\private-backups\valora-014.json'
Remove-Item Env:VALORA_PG_TRANSFER_CONFIRM
```

Hasil restore diverifikasi via readback fingerprint, tidak overwrite DB. Source DB tetap utuh. `qa:pg` kini menguji backup logis/restore ke database kedua, menolak restore ulang, dan membandingkan checksum. Pengujian native pg_dump/pg_restore, crash recovery, concurrency/load dan hardening belum selesai.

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

Login ulang, cek health, saldo dan jurnal; hentikan server sebelum kembali ke data lama, `Remove-Item Env:VALORA_DATA_DIR`. File lama tidak diubah. Untuk PostgreSQL gunakan bagian 5; skrip JSON menolak mode PG. Native PostgreSQL pg_dump/pg_restore belum diuji. DEV 0.13 menambah backup/restore logis terverifikasi pada DB baru; lihat bagian 5.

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

## 10. DEV 0.16 — Customer, KYC & Operational Excellence

- 160/160 backend/domain/HTTP PASS lokal (6 tes baru); 7 JSX parse PASS; 11 PG integration tests, 128 browser checks disiapkan. Actual PG/browser/build/typecheck NOT_RUN pada builder. Financial engine, storage adapter, origin, RBAC dan schema 38 projection dipertahankan.
- Direktori nasabah: GET customers tanpa page/limit tetap mengembalikan array (wizard, merge, compliance). Dengan pagination: items, total, page, limit, pages, sort, summary. Sort CIF/nama/jenis/cabang; status KYC pending memiliki prioritas dibanding profil terverifikasi. Arsip aktif/semua/arsip saja. Scope tenant/cabang dan masking lama tetap berlaku. Ekspor menggunakan filter terakhir diterapkan dan seluruh daftar, tidak hanya halaman aktif. Ini pagination domain server, bukan SQL query langsung.
- KYC: kode pos 5 digit, masa berlaku identitas tanggal valid, referensi pajak dan registrasi badan DEMO-... opsional; field baru dipertahankan saat klien lama tidak mengirimkannya. Maker-checker, stale version, masking identitas dan review tetap berlaku. Status worklist dan perbandingan profil aktif vs usulan (hanya pengajuan pending dengan base version sesuai). BNS/BNB: tombol baca profil dan riwayat pada draft, tanpa perubahan transaksi. Bukan legal validation atau clearance AML.
- Inventaris: filter valuta/loket dan ringkasan posisi yang terlihat; aksi finansial dan transfer tidak berubah. Format angka laporan memakai BigInt dan timestamp WIB hanya pada presentasi; snapshot, hash, ekspor tetap raw. Toolbar dan field diperhalus; visual aktual pending.
- Pengujian 5.000 CIF sintetis in-memory (bukan transaksi) mencakup pagination, scope dan total. Benchmark PG 30 warm reads lama dipertahankan; benchmark PG 5.000–10.000 transaksi belum dilakukan.
- Delta register 188 langkah dicatat, tidak ada perubahan status atau sign-off: 18 tersedia, 23 kontrol alternatif, 114 parsial, 33 policy-blocked. Audit manual field-by-field, administrasi, mutasi dan rekonsiliasi lanjutan, canonical SQL, load test, security, UAT dan D-01–D-20 masih terbuka. Synthetic only. Tidak ada dependency atau migration baru. Gunakan database baru melalui SETUP_POSTGRES.cmd; jangan copy .env.local.
