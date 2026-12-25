# VALORA / FX — DEV 0.7 Security, Performance & Premium UI

**Sandbox lokal; data sintetis saja. Dilarang digunakan untuk transaksi nyata.** Lanjutan source DEV 0.6 Parity & Visual Refinement. Next.js full-stack, React, JSON atau PostgreSQL/Drizzle. Origin patch, financial engine, KYC, compliance, shift, maker-checker dan gate D-01–D-20 dipertahankan. Tidak ada Figma, Work, Codex atau layanan berbayar yang dipakai dalam development increment ini.

## 1. Upgrade Windows (JSON lokal, rekomendasi)

1. Hentikan server DEV 0.6 dengan Ctrl+C. Ekstrak ZIP ke folder **baru** `valora-dev-0.7`. Jangan overwrite versi lama. Buka PowerShell di folder yang berisi `package.json`.
2. Jalankan:

```powershell
npm.cmd install
npm.cmd run seed:demo
npm.cmd run dev
```

Jangan gunakan `npm audit fix --force`. Jalankan `npm.cmd install` pada folder baru. Tidak ada dependency baru dibanding DEV 0.6. Buka http://127.0.0.1:3000; health http://127.0.0.1:3000/api/v1/health harus menampilkan version `0.7.0`, mode `SIMULATION_ONLY`, storage `json-single-process` (atau `postgresql` jika dipilih). Biarkan terminal server hidup. `START_VALORA.cmd` juga dapat digunakan setelah dependency tersedia.

### Pertahankan data DEV 0.6 (alternatif seed)

Hentikan server lama; backup seluruh folder `.valora` lama. Jika folder baru belum memiliki data, salin `.valora` lama ke root project DEV 0.7. Contoh PowerShell dari root DEV 0.7:

```powershell
Copy-Item -Path 'D:\download\VALORA_DEV_0.6_Parity_Visual_Refinement\valora-dev-0.6\.valora' -Destination '.\.valora' -Recurse
npm.cmd install
npm.cmd run dev
```

Sesuaikan path sesuai lokasi ekstraksi. **Jangan jalankan seed saat membawa data lama.** Jangan jalankan dua server pada dataset JSON yang sama. Koleksi baru diinisialisasi kompatibel, bukan reset saldo. Seed menolak dataset berisi pekerjaan. Untuk migrasi PostgreSQL, lihat bagian 5. Password lama yang pernah diganti tidak di-reset.

Akun demo: `teller-01`, `teller-02`, `manager-01`, `owner-01`, `compliance-01`, `compliance-02`, `admin-01`, `other-01` (tenant B). Password default `ValoraDemo!2026` kecuali dikonfigurasi berbeda. Khusus sandbox, jangan deploy publik.

## 2. QA Automation Kit

Klik dua kali `RUN_QA.cmd`, atau jalankan `npm.cmd run qa`. Runner menggunakan **copy source/dependency fisik pada drive yang sama**, dataset dan port loopback terpisah. Server kerja dapat tetap hidup. QA tidak membaca database atau data operasional kamu. Hasil Windows di `QA_RESULTS/<timestamp>.zip` atau folder timestamp jika kompresi gagal. Upload ZIP terbaru. Browser mencoba Microsoft Edge kemudian Chromium. Jika browser tidak tersedia, jalankan `npx.cmd playwright install chromium` (gratis), lalu ulangi. PostgreSQL diuji terpisah.

Baseline Windows DEV 0.6 (ZIP QA 2026-12-05T04-49-47-265Z): 87/87 unit/HTTP, production build dan TypeScript PASS, 91/91 browser checks, 0 console/HTTP errors, 82 screenshot. DEV 0.7 mempertahankan semua skenario lama dan menambahkan delapan checks dashboard per role serta satu audit pagination check; target 100 checks, belum dijalankan pada Windows. Benchmark 5.000 transaksi dijalankan otomatis pada data sintetis terisolasi. Semua gagal tetap tercatat.

**Styling:** dashboard role-specific, layout dua kolom, quick actions Teller dan kurs aktif, antrean Compliance, ringkasan Admin, pagination tabel (12 default, opsi 25/50), sticky header, dropzone CSV/XLSX, subtotal live per pecahan, review KYC dua kolom dan label Indonesia. UI tabel masih menerima daftar lengkap API lama; pagination backend tersedia opt-in pada transaksi, arsip dan audit untuk integrasi baru. QA screenshot tambahan viewport 1680×960, bukan hanya full page. Kesesuaian visual baru masih perlu verifikasi Windows.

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
$env:DATABASE_URL = 'postgresql://valora_dev07:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_dev07'
npm.cmd run db:migrate
npm.cmd run seed:demo
npm.cmd run dev
```

Buat role dan DB dahulu via pgAdmin atau psql. Untuk membawa data JSON, ganti seed dengan `npm.cmd run db:import -- '.\.valora\demo-state.json'` pada DB kosong; akun/sesi pada salinan import direset sesuai mekanisme lama. Untuk DB existing, backup dahulu lalu `db:migrate` **tanpa seed/import**. Jangan menjalankan versi lama dan baru pada DB yang sama. Migrasi 0001, 0002 (CHECK koleksi KYC/ops diperluas), 0003 (29 proyeksi relasional), 0004 (rekonsiliasi kas immutable; total 30 proyeksi), 0005 (4 indeks scope dan antrean) berurutan; backfill sinkronisasi satu transaksi. JSONB masih sumber kanonis transisional. Proyeksi typed bukan 98 tabel final; jangan edit langsung. Schema `valora_finance` mencakup org, user (tanpa hash), master, transaksi, kas, stok, ledger, KYC, case, import batch/grup dan snapshot. Constraint FK komposit tenant, kode sukses import unik, ledger balance. PostgreSQL aktual, SQL migration, concurrency dan RLS belum terverifikasi. `npm.cmd run test:pg` hanya pada DB disposable yang sudah dimigrasi: set `VALORA_TEST_DATABASE_URL` ke DB test terpisah, jangan arahkan ke DB kerja. Empat integration test SKIP bila variabel belum diatur. Untuk kembali JSON: stop server, `Remove-Item Env:DATABASE_URL`, start ulang. Dataset tidak auto-sync.

## 6. Security, performance dan backup (baru)

- Request JSON dibatasi secara streaming (64 KiB umum / 1 MiB import), media type JSON, query duplikat/berlebihan ditolak, cross-site Fetch Metadata ditolak. Origin patch loopback tetap dipakai; request non-browser tanpa Origin masih boleh dengan autentikasi. Security headers DENY framing, nosniff dan no-referrer; belum CSP lengkap/TLS/MFA/pen-test.
- JSON writer mutex lintas proses, write melalui file sementara unik, fsync file sebelum rename. Jika `STORE_BUSY` (503), ulangi payload dan idempotency key sama setelah periksa status. Jangan menghapus `writer.lock` saat proses VALORA hidup. Jika crash, hentikan SEMUA server/seed/QA yang menunjuk dataset tersebut, backup file data, periksa PID lock dan file state, baru hapus lock manual bila yakin pemilik sudah berhenti. JSON bukan database produksi; tidak menjamin durability direktori/power loss. Tetap gunakan satu server aktif per dataset.
- Login username tak dikenal menggunakan bucket bersama untuk membatasi pertumbuhan map. Per-user throttle dan sesi revocable tetap berlaku. Idempotency scope dan payload conflict tetap dipertahankan; concurrent request sama diuji melalui handler HTTP. Cache key frontend dibersihkan saat pergantian akun. Tidak ada retry otomatis.
- API baru opsional: `GET /api/v1/transactions?page=1&limit=25`, `transactions/archives?page=1&limit=25`, `audit?page=1&limit=25&q=...`; limit 1–100; response `{items,total,page,limit,pages}`. Tanpa parameter page/limit, array legacy tidak berubah. Filter dan permission dahulu, slicing kemudian. Bukan SQL pagination; JSONB decode seluruh state tetap bottleneck. Audit dan ekspor jurnal tidak bocorkan data event mentah. Export jurnal tetap lengkap meski filter berisi page/limit.
- PostgreSQL global lock masih dipertahankan demi konsistensi, lock timeout 5 detik dan statement timeout 30 detik per statement, codec ordering menggunakan rank map. 4 indeks relasional baru, 30 tabel proyeksi tetap; belum canonical SQL reads atau RLS. Tidak ada benchmark DB nyata.

### Backup/recovery JSON lokal (offline, tidak overwrite)

Stop seluruh server dahulu. Pastikan `DATABASE_URL` tidak diset. Backup menyertakan hash password dan data sintetis, tanpa sesi atau throttle. **Jangan upload backup ke chat/QA, simpan privat.** Checksum mendeteksi kerusakan, bukan autentikasi kriptografis/backup terenkripsi. Gunakan hanya backup milik sendiri.

```powershell
npm.cmd run backup:local -- valora-backup-07.json
npm.cmd run backup:verify -- valora-backup-07.json
npm.cmd run backup:restore -- valora-backup-07.json .valora-restored
```

Target restore harus folder baru yang belum ada. Uji pemulihan secara terpisah:

```powershell
$env:VALORA_DATA_DIR = '.valora-restored'
npm.cmd run dev
```

Login ulang, cek health, saldo dan jurnal; hentikan server sebelum kembali ke data lama, `Remove-Item Env:VALORA_DATA_DIR`. File lama tidak diubah. Untuk PostgreSQL gunakan backup native pg_dump/pg_restore pada database uji terpisah; skrip JSON menolak mode PG. Pemulihan PG belum diuji.

## 7. Hasil dan batasan

99/99 unit/domain/HTTP lokal lulus; benchmark 5.000 transaksi dan seed 18 transaksi, JSX transpile syntax lulus. Lihat `docs/test-results.txt`, `docs/performance-results.txt`, `docs/postgres-test-status.txt`, `docs/DEV_0.7_IMPLEMENTATION_STATUS.md`. Empat integrasi PG skip karena database belum tersedia. Next.js build, TypeScript full typecheck, Playwright dan visual render DEV 0.7 belum diuji aktual karena dependency Next tidak tersedia di lingkungan pembuat; jalankan RUN_QA Windows. Tidak ada dependency baru. Seluruh fitur lama dan 14 definisi laporan internal dipertahankan, semua D-01–D-20 OPEN; HPP/GL final, AML resmi, document vault, pengiriman regulator, full SINTA parity, audit security produksi, 98 entitas kanonis dan sign-off produksi masih belum tercapai.

Rujukan: source DEV 0.6, ZIP QA Windows `2026-12-05T04-49-47-265Z.zip` (82 screenshot), baseline visual V1.6. Legacy `npm.cmd run demo` masih UI DOM lama; gunakan Next.js. Tidak ada Figma/Codex/Work atau layanan berbayar dalam development.
