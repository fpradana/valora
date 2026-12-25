# VALORA / FX — DEV 0.3 Transaction & Financial Engine

**Sandbox lokal. Hanya data sintetis. Jangan gunakan untuk transaksi atau identitas nasabah sungguhan.**

Baseline DEV 0.2, patch origin DEV 0.1.1, desain V1.6. Next.js full-stack, React, domain service, JSON lokal / PostgreSQL Drizzle. Semua D-01–D-20 tetap OPEN. Tidak ada HPP, laba, GL final atau pelaporan regulator resmi.

## 1. Upgrade Windows (disarankan: JSON lokal terlebih dahulu)

1. Hentikan server DEV 0.2 dengan Ctrl+C. Ekstrak ZIP **ke folder baru** `valora-dev-0.3`. Versi lama tetap utuh.
2. Buka PowerShell pada folder yang memiliki `package.json`. Jalankan (gunakan `npm.cmd` agar tidak terblokir execution policy PowerShell):

```powershell
npm.cmd install
npm.cmd run seed:demo
npm.cmd run dev
```

3. Buka http://127.0.0.1:3000. Cek http://127.0.0.1:3000/api/v1/health: versi `0.3.0`, mode `SIMULATION_ONLY`, storage `json-single-process` (atau `postgresql` jika dikonfigurasi). Jangan tutup PowerShell. `START_VALORA.cmd` juga dapat menjalankan Next setelah dependency terpasang. Jangan jalankan `npm audit fix --force`; bila npm melaporkan masalah, simpan output `npm.cmd audit` untuk ditinjau.
4. Login `teller-01` dengan password `ValoraDemo!2026`. Akun demo lain: `teller-02`, `manager-01`, `owner-01`, `compliance-01`, `admin-01`, `other-01` (tenant B). Jika membawa data lama, password yang telah diganti tetap berlaku. Semua akun sandbox. Jangan deploy publik.

### Bila ingin mempertahankan data DEV 0.2

Sebelum seed, hentikan server lama. Backup folder lama `.valora`, lalu salin ke folder baru (yang belum memiliki data). Misalnya, dari folder DEV 0.3:

```powershell
Copy-Item -Path 'D:\download\VALORA_DEV_0.2_Full_Application_Foundation\valora-dev-0.2\.valora' -Destination '.\.valora' -Recurse
npm.cmd run dev
```

**Jangan menjalankan seed jika ingin mempertahankan data.** Seed menolak dataset yang sudah berisi pekerjaan. Data legacy kompatibel; koleksi finansial baru dibuat saat dibutuhkan. Event settlement DEV 0.2 tidak di-posting ulang menjadi ledger baru. Saldo lama tidak di-reset. Replay idempotency lama tanpa scope tidak dilayani; periksa jurnal. Hindari menjalankan dua server pada satu folder data JSON.

## 2. QA Automation Kit — tanpa Work/Codex/Figma

Sesudah install, jalankan `RUN_QA.cmd` (atau `npm.cmd run qa`). Runner menyalin source yang dibutuhkan ke folder temporer, menggunakan dependency lokal, membuat dataset JSON sintetis terpisah, menjalankan unit/HTTP test, seed, build Next.js, server loopback dengan port dinamis, dan Playwright. Server DEV kamu boleh tetap berjalan karena QA tidak menggunakan port 3000 atau `.valora` kerja. Jangan arahkan ke database produksi.

Browser: mencoba Microsoft Edge yang sudah terpasang, kemudian Chromium Playwright. Jika kedua browser tidak tersedia, install browser gratis dengan `npx.cmd playwright install chromium`, lalu ulangi. Tidak diperlukan akun atau layanan berbayar. Jika npm tidak bisa mengakses registry atau izin browser/port ditolak, hasil dicatat gagal/terblokir, bukan pass. Jika build gagal, runner mencoba dev webpack agar hasil browser masih dapat dikumpulkan; build tetap FAIL.

Hasil: `QA_RESULTS/<timestamp>.zip` di Windows (jika kompresi berhasil) atau folder timestamp jika ZIP gagal. Berisi `QA_REPORT.md`, `SUMMARY.json`, `unit-tests.log`, `seed.log`, `build.log`, `server.log`, `browser.log` serta `browser-results.json`, `BUG_REGISTER.csv`, dan screenshot jika browser tersedia. Upload ZIP terbaru ke chat. Tidak perlu screenshot satu-satu. Log dapat memuat error browser sintetis; periksa sebelum membagikan. QA hanya memverifikasi fungsi yang telah ditulis; bukan seluruh 109 skenario atau 155 target desain.

Cakupan Playwright: login 7 akun, dashboard role, menu yang tersedia, owner detail deny, isolasi tenant B, QA-001 simpan 3 lembar USD100 dan reopen Rp4.875.000, BNB hingga settlement/handover, logout, screenshot 1680×960 dan jurnal Teller 1366×768. Backend automated tests juga mencakup BNS/BNB, approval, split payment, version, origin, shift, transfer, kas, ledger, koreksi, idempotency. QA browser belum dijalankan oleh pembuat paket. Test PostgreSQL terpisah.

```powershell
npm.cmd test
npm.cmd run qa
```

## 3. PostgreSQL lokal (opsional setelah UI berjalan)

PostgreSQL gratis/open source. Bila belum terpasang, gunakan https://www.postgresql.org/download/windows/; target PostgreSQL 16+. Jangan membuka server ke internet. Buat database **development baru** (mis. `valora_dev03`) dan role lokal pemilik database dengan password unik; backup database DEV 0.2 sebelum migrasi. Dalam pgAdmin Query Tool sebagai postgres, perintah terpisah:

```sql
CREATE ROLE valora_dev03 LOGIN PASSWORD 'GANTI_PASSWORD_LOKAL';
CREATE DATABASE valora_dev03 OWNER valora_dev03;
```

PowerShell yang sama dengan project (URL-encode password khusus, jangan menyimpan URL dalam Git):

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev03:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_dev03'
npm.cmd run db:migrate
npm.cmd run seed:demo
npm.cmd run dev
```

Jika membawa data dari JSON, **ganti langkah seed** dengan `npm.cmd run db:import -- '.\.valora\demo-state.json'`. Script import menolak database berisi pekerjaan dan menghapus akun/sesi dari salinan import agar akun simulasi diinisialisasi baru. File sumber tidak diubah. Bila memakai DB DEV 0.2 yang sudah ada, backup dahulu dan jalankan `db:migrate` saja, tanpa seed/import. Migration 0001 + 0002 menyiapkan 17 tabel relasional terstruktur dalam schema `valora_finance` dan sinkronisasi backfill dalam transaksi. Health harus menunjukkan PostgreSQL. Jika error, sistem tidak fallback diam-diam. Untuk kembali ke JSON, stop server dan `Remove-Item Env:DATABASE_URL` sebelum start. Dua dataset tidak tersinkron otomatis.

**Status skema:** JSONB `valora_sandbox.records` masih sumber kanonis transisional. 17 tabel relasional merupakan proyeksi finansial bertipe dan FK komposit tenant, di-upsert dalam transaksi yang sama melalui adapter Drizzle. Tidak boleh mengedit proyeksi langsung. `state_lock` global masih digunakan; belum skema kanonis penuh 98 entitas, RLS, indeks/locking produksi atau concurrency benchmark. Deferred constraint trigger menargetkan keseimbangan debit/kredit pada proyeksi ledger. SQL/migration dan integration belum dijalankan pada PostgreSQL nyata di lingkungan pembuat. Tes projection object telah lulus secara lokal.

Integration testing hanya pada database disposable terpisah, misalnya `valora_test03`:

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev03:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_test03'
npm.cmd run db:migrate
$env:VALORA_TEST_DATABASE_URL = $env:DATABASE_URL
npm.cmd run test:pg
```

Test mengubah DB disposable. Dua skenario PG akan SKIP jika `VALORA_TEST_DATABASE_URL` belum diatur. Kembalikan DATABASE_URL development setelah tes. Jangan test pada data kerja.

## 4. Fitur baru dan skenario manual

- **QA-001:** Teller → Penukaran valas → Mulai BNB → pilih Ayu Demo → rincian USD100 grade A 3 lembar → Simpan & keluar. Pada daftar draft total Rp4.875.000; buka kembali dan Kembali ke rincian: 3 lembar. Data langkah aktif divalidasi sebelum keluar; jika invalid, tetap di wizard. Baris tak berubah tidak menghapus split payment. Simpan info dan checklist sintetis dalam satu command. Saat menu lain ditekan tanpa tombol simpan, perubahan lokal yang belum dikirim tetap belum tersimpan; gunakan Simpan & keluar.
- **Pembatalan:** transaksi diajukan tanpa pembayaran atau handover dapat dibatalkan pembuat/Manager, reservasi dilepas, fisik dan kas tidak berubah. Pembayaran parsial atau handover memblokir pembatalan; ajukan case koreksi. Invoice tidak dipakai ulang.
- **Settlement:** BNS net tunai menambah kas; BNB net tunai mengurangi; bank tidak mengubah kas. Parsial per leg. Antrean pembayaran BNB tunai tersedia. Kas kurang tetap pending; tidak auto-debit. UI mempertahankan idempotency key untuk payload yang sama saat hasil request tidak diketahui selama halaman masih hidup; versi dan scope dicek server. Refresh browser kehilangan key lokal, periksa jurnal sebelum membuat operasi baru.
- **Akuntansi:** Manager/Admin → Akuntansi. Setiap settlement baru atau setor/tarik modal membentuk pasangan debit/kredit clearing yang berimbang; bukan laba/GL final. Handover tetap FINANCIAL_REVIEW / PENDING_POLICY. Case koreksi dapat disetujui aktor berbeda; tidak ada refund/reversal otomatis. Implementasi pembalik finansial aktual menunggu D-05 dan D-14.
- **Inventaris:** Manager → Inventaris → Kirim valas antar L01/L02. Fisik asal berkurang saat dispatch, reservasi dipertahankan; status IN_TRANSIT. Admin atau manager berbeda menerima, baru fisik tujuan bertambah. Transfer hanya dua loket dalam cabang sama; transfer antar cabang menunggu perluasan scope/model. Bukti sintetis wajib. Riwayat event terlihat.
- **Kas/shift:** buka shift dengan hitungan kas awal tepat, tutup hanya jika kas aktual sesuai dan tidak ada transaksi SUBMITTED di loket. Manager/Admin dapat setor/tarik dengan saldo versi, alasan dan bukti. Snapshot rekonsiliasi tidak mengubah saldo. Shift association disimpan pada draft baru jika shift terbuka; gate shift wajib, hitung pecahan valas dan persetujuan master penuh masih terbuka.
- **Jurnal:** filter tanggal/jenis/status/kata kunci, nota final read-only / print PDF simulasi, CSV internal untuk Manager/Admin dengan audit export dan formula escaping. Bukan export resmi atau ZIP invoice penuh. Preview dan cetak ulang tidak menambah counter.
- **Visual:** pertahankan palet forest/ivory/mint, serif display, icon vector, KPI, action bar dan pola workspace V1.6. Tambah density tabel, jarak editor, focus states dan print layout. Kesesuaian piksel dan responsivitas belum diuji secara aktual.

## 5. Data dan batasan

Seed menghasilkan 18 transaksi melalui domain engine, dua shift, sebelas entry ledger clearing, satu transfer diterima, satu mutasi kas dan satu case koreksi (hasil verifikasi lokal). Semua waktu mengikuti saat seed, bukan histori palsu. DEV 0.3 menambah 15 tes (49 total lokal), dua tes integrasi PG disertakan tetapi SKIP. Lihat `docs/test-results.txt` dan `docs/postgres-test-status.txt`. Source React telah lolos parse JSX; build Next.js dan Playwright belum diverifikasi di lingkungan pembuat, registry npm/server PostgreSQL/browser tidak tersedia untuk pengujian aktual di sini. Lockfile dihasilkan oleh instalasi lokal. Fallback `npm.cmd run demo` masih UI DOM lama; tidak mendukung layar React DEV 0.3 dan bukan jalur yang direkomendasikan.

Belum: semua 159 API, 98 tabel kanonis, posting HPP/GL, reversal/refund aktual, settlement provider, aturan threshold/TKT/TKM resmi, dokumen asli, KYC/BO lengkap, import massal, 14 laporan, admin assignment, MFA/RLS, security review produksi. D-01–D-20 tetap OPEN, mode produksi diblokir. Jangan menyamakan approval simulasi dengan persetujuan operasional/legal. Tidak ada call Figma/Codex dan tidak ada layanan berbayar yang digunakan untuk increment ini.

Referensi: DEV 0.2 source ZIP; PRD v0.2 Post Audit; Business Logic v0.1; Decision Register D-01–20; System Architecture & ERD V1.0; Technical Specification/Contracts V1.0; V1.6 release QA. Lihat `docs/IMPLEMENTATION_STATUS.md` untuk trace dan batasan.
