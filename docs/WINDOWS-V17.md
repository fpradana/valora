# VALORA V1.7 di Windows

Gunakan Node.js 22.9 atau lebih baru dan npm. Pengujian lokal memakai Node.js 26.14, Chromium headless dan PostgreSQL 19. Jalankan dari PowerShell di akar proyek. Font dilayani dari bundel lokal setelah instalasi.

## Instalasi simulasi baru

Ekstrak arsip sumber ke direktori baru. Pastikan tidak ada .env.local atau DATABASE_URL dan tidak ada proses yang memakai port 3274. Jalankan perintah berikut satu per satu. Berhenti jika ada perintah yang gagal.

```powershell
npm.cmd ci
node_modules\.bin\playwright.cmd install chromium --only-shell
$env:VALORA_STORAGE = 'json'
$env:VALORA_DATA_DIR = Join-Path $PWD 'QA_RESULTS\synthetic'
if ((Test-Path .env.local) -or $env:DATABASE_URL -or (Test-Path $env:VALORA_DATA_DIR)) { throw 'Gunakan sandbox kosong' }
npm.cmd run seed:rich
npm.cmd run build
npm.cmd start -- -p 3274
```

Buka http://127.0.0.1:3274 hanya untuk simulasi. Untuk menghentikan server tekan Ctrl+C. Untuk menjalankan ulang, tetapkan kembali dua variabel VALORA di atas dan jalankan perintah start. Jangan ulangi seed.

## Upgrade dan pemulihan

1. Hentikan server lama. Simpan direktori sumber lama serta backup konfigurasi dan data secara terpisah. Jangan masukkan data atau rahasia ke arsip kode.
2. Ekstrak kode baru ke direktori berbeda. Jangan timpa node_modules, .next atau basis data. Jalankan npm.cmd ci dan npm.cmd run build.
3. Uji pada sandbox sintetis baru sesuai prosedur di atas. Perubahan UI ini tidak memerlukan migrasi skema. Jangan menjalankan seed di instalasi yang sudah berisi data.
4. Untuk rollback, hentikan versi baru, kembali ke direktori lama dengan konfigurasi lamanya. Untuk checkpoint TAR gunakan tar.exe -xf dengan opsi -C menuju folder kosong lalu pasang dependensi dari lockfile.
5. Pengaturan tampilan tersimpan per browser, origin dan akun. Gunakan port yang sama untuk membandingkan preferensi setelah upgrade.

## Pengujian ulang

Dari terminal lain pada direktori yang sama dengan server simulasi aktif, jalankan berurutan. Matriks membaca ID dari QA_RESULTS/synthetic/demo-state.json yang dihasilkan seed. Gunakan hanya data sintetis.

```powershell
npm.cmd test
npm.cmd run qa
$env:ALL_WIDTHS = '1'
node scripts/qa-v17.mjs 3274
node scripts/qa-v17-index.mjs 3274
node scripts/qa-v17-switch.mjs 3274
$env:VALORA_THEME_QA_URL = 'http://127.0.0.1:3274'
npm.cmd run qa:theme:dev
```

Salin bukti lama sebelum memakai kembali nomor port yang sama. Skrip pembanding opsional node scripts/qa-v17-compare.mjs 3274 memerlukan QA_RESULTS/figma-review.json dari paket bukti. Referensi ini hanya untuk evaluasi lokal. Suite PostgreSQL terpisah menggunakan npm.cmd run qa:pg sesuai README dan hanya untuk instance lokal sekali pakai.
