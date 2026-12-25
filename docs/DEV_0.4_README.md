# VALORA / FX — DEV 0.4 Stabilization + KYC, Compliance & Approval

**Local sandbox — synthetic data only. Not production-ready.**

Lanjutan source DEV 0.3 (bukan rebuild). Mempertahankan Next.js full-stack, React, patch origin, domain financial engine, Drizzle/PG adapter, data JSON lokal, desain forest/ivory V1.6, dan semua D-01–D-20 tetap OPEN. Tidak ada layanan berbayar, Figma atau Codex. Tidak ada posting HPP/GL final, live screening, keputusan legal AML atau pengiriman regulator.

## 1. Upgrade Windows — data demo baru (direkomendasikan untuk QA)

1. Stop DEV 0.3 dengan Ctrl+C. Ekstrak ZIP ke folder baru, jangan overwrite project sebelumnya.
2. Buka PowerShell di folder `valora-dev-0.4` yang berisi `package.json`.
3. Jalankan:

```powershell
npm.cmd install
npm.cmd run seed:demo
npm.cmd run dev
```

Node.js 22+; gunakan `npm.cmd` jika PowerShell memblokir npm.ps1. `START_VALORA.cmd` dapat menjalankan development server, tetapi tidak otomatis seed. Jangan `npm audit fix --force`.

Buka http://127.0.0.1:3000. Cek http://127.0.0.1:3000/api/v1/health: version `0.4.0`, mode `SIMULATION_ONLY`, storage `json-single-process` atau `postgresql` sesuai pengaturan. Jangan tutup terminal server saat menguji UI.

### 1b. Pertahankan data DEV 0.3 (alternatif, bukan langkah tambahan)

Backup `.valora` lama setelah menghentikan server lama. Salin seluruh folder `.valora` ke project baru yang belum memiliki data. Contoh dari folder DEV 0.4, sesuaikan path bila berbeda:

```powershell
Copy-Item -Path 'D:\download\VALORA_DEV_0.3_Transaction_Financial_Engine\valora-dev-0.3\.valora' -Destination '.\.valora' -Recurse
npm.cmd install
npm.cmd run dev
```

**Jangan seed jika membawa data lama.** Seed menolak dataset berisi pekerjaan. Koleksi baru diinisialisasi sesuai kebutuhan; tidak reset transaksi, saldo, profil pengguna atau hash password lama. Untuk melihat data baru lengkap pada upgrade, gunakan dataset sintetis lain (fresh folder) atau QA kit. Akun `compliance-02` ditambahkan saat auth init. Jangan menjalankan dua server pada satu folder data JSON.

## 2. Login demo

Password default seluruh akun pada fresh seed: `ValoraDemo!2026`. Akun lama dengan password yang sudah diubah tetap menggunakan password masing-masing.

| Username | Role |
|---|---|
| teller-01 | Teller L01 |
| teller-02 | Teller L02 |
| manager-01 | Manager JKT |
| owner-01 | Owner aggregate |
| compliance-01 | Compliance maker |
| compliance-02 | Compliance reviewer (akun tambahan) |
| admin-01 | Admin Pusat |
| other-01 | Teller tenant B |

## 3. QA Automation Kit Windows — RUN_QA.cmd

Double-click `RUN_QA.cmd`, atau `npm.cmd run qa`. Runner menggunakan source/dependency **salinan fisik** di folder sementara saudara project (`.valora-qa04-...`) pada drive yang sama. Tidak memakai junction node_modules lintas drive. Butuh ruang kosong untuk salinan dependency dan build. Tidak install dependency tambahan jika npm install project sudah berhasil; browser Edge lokal dicoba dahulu, kemudian Chromium Playwright. Jika keduanya belum tersedia, `npx.cmd playwright install chromium` (gratis, perlu akses internet) atau laporkan BLOCKED.

Runner tidak memakai server port 3000, `.valora` kerja, file `.env`, database kerja, atau akun real. `DATABASE_URL` dikosongkan hanya di child process QA. Dataset sintetis terpisah. Port dinamis, build bundler default Next.js, TypeScript, dev fallback jika build gagal, log incremental stdout/stderr, exit code, health gate. Build failure tetap FAIL meskipun fallback dev berhasil. Jika dependency copy atau server health gagal, tahap berikut dicatat NOT_RUN. Windows taskkill dibatasi PID process QA yang diluncurkan runner. Folder temporer dibersihkan saat selesai; jika tidak dapat dihapus, path diberitahukan. Jangan menghapus folder project utama.

Output: `QA_RESULTS/<timestamp>.zip` (atau folder timestamp jika ZIP tidak berhasil). Termasuk SUMMARY.json, QA_REPORT.md, environment.log, unit-tests.log, build.log, typescript.log, server.log, seed.log, browser.log, browser-results.json, BUG_REGISTER.csv, screenshot jika tersedia. Upload ZIP terbaru; log bisa berisi data sintetis atau path lokal, periksa sebelum berbagi.

Skenario: 65 backend tests; QA-001 draft BNB, V03-001 tanggal kalender, login 8 akun, navigasi role, UI review KYC, UI review screening, profil nasabah, akses owner/tenant, settlement, handover, screenshot 1680×960 / 1366×768. PostgreSQL tes terpisah (lihat bagian 6). Belum merupakan seluruh 109 skenario UAT atau 155 target layar V1.6.

## 4. Stabilisasi DEV 0.3

- QA-001: perilaku save active step dari DEV 0.3 dipertahankan; regression persistence 3 lembar USD100 = Rp4.875.000. Browser regression perlu lolos di Windows.
- V03-001: tanggal jurnal aktif, arsip dan CSV internal memvalidasi kalender Gregorian YYYY-MM-DD (termasuk tahun kabisat); 2026-02-30 dan 2026-13-01 ditolak HTTP 422 INVALID_DATE, rentang terbalik ditolak. Filter kosong tetap valid. Tes domain dan HTTP handler lulus.
- QA-002: laporan Windows menunjukkan error resolve `./D:/.../node_modules/next/dist/client/app-next-dev.js` ketika QA copy berada di C:. Gunakan temporary sibling pada volume yang sama dan dependency physical copy; default bundler Next. Perbaikan dirancang berdasarkan log, belum diuji ulang di Windows.
- QA-003: simpan log stdout/stderr incremental, perintah, CWD, exit code/signal, environment dan status tahap. Next dapat tetap menghasilkan pesan generik; tidak mengklaim penyebab seluruh build failure sudah pasti.
- QA-004: runner menyertakan Playwright dan fallback Edge/Chromium, health gate, skenario baru, tapi browser aktual masih belum teruji di lingkungan pembuat.
- QA-005: PG integration belum dijalankan, 2 test SKIP tanpa database disposable.

Bukti baseline: ZIP RUN_QA Windows `2026-12-04T18-41-22-833Z.zip` (49/49 backend, build gagal, health 500 lintas drive), screenshot ringkasan Work (48/49, 1 koneksi terblokir; TypeScript lulus; prerender FS blocked; QA-001 persistence lulus; 11 ledger clearing seimbang; V03-001). ZIP mentah Work 79 pemeriksaan tidak tersedia. Tidak menyimpulkan visual/full browser pass dari ringkasan tersebut.

## 5. Modul DEV 0.4 — skenario manual

### Nasabah dan KYC

Teller/Manager/Admin: Nasabah → filter nama/CIF, tipe (Perorangan, Badan usaha, KUPVA, Bank, Yayasan), aktif/arsip → Profil. Ajukan profil KYC dengan referensi identitas `DEMO-...`, negara, pekerjaan, wilayah, alamat, kontak opsional, dan tipe-spesifik: tanggal/tempat lahir serta gender untuk perorangan; perwakilan dan BO untuk badan. Tidak ada NIK/paspor asli. Pengkinian punya expected version, snapshot dan antrean pending; data aktif tidak berubah sebelum reviewer berbeda menyetujui. Pengkinian nama legacy masih tersedia untuk Manager/Admin (bukan workflow KYC baru). Tidak ada verifikasi identitas eksternal.

Manager/Compliance: Review KYC → Tinjau profil → Putuskan APPROVE/REJECT beserta alasan. Review dokumen metadata sintetis `RECORDED_DEMO` → `VERIFIED_DEMO`/`REJECTED`; bukan upload file asli, pemindaian atau document vault. Freshness gate belum disahkan, profil demo belum otomatis memblokir transaksi. Daftar dan profil identitas dimasking.

Manager/Admin: Gabungkan CIF → target dan sumber tipe/cabang sama → review oleh Manager/Compliance berbeda. Sumber diarsipkan, transaksi historis tidak ditulis ulang. Target menampilkan histori sumber sesuai scope. Draft/submitted, pending profile/dokumen, screening/AML aktif sumber memblokir merge. Tidak ada merge berantai, field-by-field conflict resolution, pemindahan dokumen atau auto-merge; histori sumber tetap dapat dibaca melalui filter arsip oleh role berizin.

### Compliance manual

Login `compliance-01` → Kepatuhan. Tab Screening & EDD, Watchlist, Case AML, Kebijakan. Tambah watchlist dummy PEP/SANCTIONS/INTERNAL, buka screening dengan/ tanpa kandidat, risk, PEP, CDD/EDD dan alasan. Login `compliance-02` untuk review (dilarang self approval); `POTENTIAL_MATCH` bukan confirmed match; konfirmasi hanya jika ada watchlist reference. Tidak ada matching otomatis, API daftar resmi, PEP auto reject, atau clearance legal.

Case Threshold/TKT/TKM/EDD terpisah: CIF dan opsional transaksi yang cocok scope, indikator wajib, review beda aktor, CLOSED_DEMO/ESCALATED_DEMO. Tidak memicu auto-hold, perubahan saldo, auto-report atau pengiriman PPATK. Eskalasi lanjutan belum lengkap. Tidak ada nilai legal hardcode. Case/workspace AML dan audit jenis event terkait hanya Compliance; owner tetap agregat, Teller tidak mendapat indikator TKM setelah draft diajukan. Existing transaction approval maker-checker dan dokumen checklist DEV 0.3 dipertahankan, bukan engine approval universal.

### Data contoh fresh seed (diverifikasi pembuat)

18 transaksi, 7 nasabah termasuk tenant B, 2 shift, 11 clearing entries dengan total debit dan kredit masing-masing Rp18.044.500, 1 transfer, 1 mutasi kas, 1 koreksi. Tambahan: 2 profil KYC approved, 3 request (1 pending), 2 metadata dokumen (1 verified), 2 watchlist, 2 screening, 4 AML case, 1 merge pending. Semua lewat domain engine. Tidak ada histori/angka laba fiktif.

## 6. PostgreSQL opsional — tetap transisional

Installer gratis PostgreSQL Windows: https://www.postgresql.org/download/windows/ . Target 16+. Jalankan lokal saja, jangan expose ke internet. Buat role + database dev terpisah via pgAdmin sebagai postgres (gunakan password unik):

```sql
CREATE ROLE valora_dev04 LOGIN PASSWORD 'GANTI_PASSWORD_LOKAL';
CREATE DATABASE valora_dev04 OWNER valora_dev04;
```

PowerShell project (URL-encode password bila mengandung karakter khusus):

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev04:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_dev04'
npm.cmd run db:migrate
npm.cmd run seed:demo
npm.cmd run dev
```

Jika impor JSON: ganti seed dengan `npm.cmd run db:import -- '.\.valora\demo-state.json'` pada DB kosong; script import tidak menimpa database berisi pekerjaan, mereset account/session pada salinan import, bukan file sumber. Untuk DB DEV 0.3 existing, backup dahulu, lakukan `db:migrate` tanpa seed/import. Jangan menjalankan versi lama dan baru bersamaan terhadap DB sama; versi lama tidak memahami koleksi KYC baru dan dapat membuang record. Untuk kembali ke JSON: stop server, `Remove-Item Env:DATABASE_URL`, lalu start. Dataset terpisah, tidak auto-sync.

17 tabel finansial relational projection tetap ada; `valora_sandbox.records` JSONB kanonis transisional. Tujuh koleksi KYC/compliance baru ikut encode/decode state via Drizzle adapter; belum tabel relasional khusus KYC, belum RLS/98 entitas kanonis. Migration 0001/0002 existing dipertahankan. Integrasi PG belum dibuktikan aktual. Hanya tes di database disposable terpisah:

```powershell
$env:DATABASE_URL = 'postgresql://valora_dev04:GANTI_PASSWORD_URL_ENCODED@127.0.0.1:5432/valora_test04'
npm.cmd run db:migrate
$env:VALORA_TEST_DATABASE_URL = $env:DATABASE_URL
npm.cmd run test:pg
```

Buat database disposable terlebih dahulu. Jangan arahkan test ke DB kerja. Setelah test, kembalikan env development atau hapus environment URL.

## 7. Pengujian dan release gate

- 65/65 local Node unit/domain/HTTP tests PASS (49 baseline + 16 baru).
- Seed smoke PASS, state roundtrip PASS, sintaks JSX via TypeScript transpile PASS. Ini bukan Next build atau full typecheck.
- PostgreSQL 2 SKIP, build/Playwright Windows NOT RUN oleh pembuat; QA runner missing dependencies branch diuji dan mencatat BLOCKED/NOT_RUN secara eksplisit.
- Tidak ada production sign-off. Semua D-01–D-20 tetap OPEN. Financial HPP/GL, reversal/refund riil, regulator, KYC upload vault, watchlist official, threshold/risk rule engine resmi, import/export nasabah, MFA, RLS dan seluruh permission matrix belum lengkap.

Lihat `docs/DEV_0.4_IMPLEMENTATION_STATUS.md`, `docs/test-results.txt`, `docs/postgres-test-status.txt` dan `docs/DEV_0.3_README.md` untuk baseline historis. Legacy `npm.cmd run demo` hanya untuk tes backend lama; UI DOM tidak mendukung menu baru, gunakan Next.js. Desain V1.6 sebagai baseline, visual parity dan responsivitas belum diverifikasi browser.
