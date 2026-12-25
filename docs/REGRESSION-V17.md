# Regresi VALORA — 11 Desember 2026

Pengujian pada Windows dengan Chromium headless menggunakan akun simulasi. Lingkungan tidak terhubung ke produksi.

| Pemeriksaan | Hasil | Bukti relatif terhadap akar proyek |
| --- | --- | --- |
| Baseline sebelum perubahan | Build berhasil dan 1.068 tes lulus | QA_RESULTS/build-retry.log dan test-retry.log |
| Build akhir dan TypeScript | Lulus | QA_RESULTS/2026-12-11T11-47-33-091Z/SUMMARY.json |
| Unit dan HTTP akhir | 1.072 lulus, 0 gagal, 0 dilewati | unit-tests.log dalam direktori yang sama |
| Browser utama | 261 lulus, 0 gagal, 0 error konsol atau HTTP tercatat oleh suite | browser-results.json |
| Dashboard dengan seed lengkap | 7 lulus | rich-browser-results.json |
| PostgreSQL lokal terpisah | 48 lulus, migrasi ulang serta backup dan restore lulus | QA_PG_RESULTS/2026-12-11T11-48-54-283Z/SUMMARY.json |
| Keamanan JSON | 12 lulus | QA_SECURITY_JSON_RESULTS/2026-12-11T11-48-04-498Z/SUMMARY.json |
| Matriks rute | 960 screenshot, 177 pasangan rute dan tema | QA_RESULTS/v17-3274/index.html dan results.json |
| Perbandingan dengan Figma | 13 pasangan diperiksa secara numerik | QA_RESULTS/v17-3274/compare.html dan comparisons.json |

## Perpindahan tema

Suite antarmuka melewati 141 pemeriksaan pada lima akun dengan nol kegagalan dan nol page error. Lima pesan 401 tercatat di halaman login. Bukti berada di QA_THEME_DEV/2026-12-11T11-52-16-732Z/results.json. Uji tambahan scripts/qa-v17-switch.mjs memakai dialog aktual, Escape, lalu Purity, Aura dan Classic. URL selama perpindahan tetap sama. Setelah kembali ke langkah pembayaran dan refresh, empat kontrol tetap sama dan objek draft sintetis identik. Tidak ada permintaan tulis API selama rangkaian tersebut. Lihat QA_RESULTS/v17-3274/switch.json.

## Metode dan temuan

- Matriks mencakup 59 pola × 3 tema × 5 lebar, ditambah dashboard untuk lima akun tambahan. Lebar 820, 1280, 1366, 1440 dan 1920 piksel dengan tinggi viewport 1000. Tangkapan halaman penuh. Akun teller-02 menyediakan draft BNS. Akses detail memakai ID seed lokal. Rute /workspace mengarah ke /workspace/dashboard sesuai alias.
- Seluruh render mempunyai judul. Tidak ada pengalihan di luar alias, luapan horizontal dokumen, atau kesalahan JavaScript yang dilaporkan. Enam respons 401 dari /api/v1/me sebelum login dicatat terpisah sebagai sessionProbes. Kontainer tabel boleh bergulir secara horizontal.
- Preferensi matriks dimuat lewat penyimpanan per akun lalu navigasi langsung. Tes interaktif tambahan memeriksa buka dan tutup dock, pencarian kosong, kontras nominal, serta toggle seri grafik. Pengujian pemilih tema melalui antarmuka dijalankan terpisah.
- Pembanding memakai lebar 1440 dan bagian atas halaman setinggi frame. Kedua raster dinormalisasi ke lebar 360 untuk mengukur rata-rata selisih absolut kanal RGB. Ini mengungkap selisih warna dan komposisi, tanpa menyatakan kesamaan piksel. Data sintetis dan jumlah baris berbeda dengan mockup.
- Pemeriksaan visual menghasilkan perbaikan pada angka gelap di kartu kas Purity, ikon aktif Aura dan ruang kosong setelah ikon pada kartu penukaran Aura dihapus. Kontrol tambahan, informasi simulasi, riwayat, tabel lengkap dan grafik tetap tersedia.

## Kegagalan awal dan pengulangan

Sandbox Windows semula menolak kanonisasi path Turbopack dan rename berkas sementara. Pengulangan di luar sandbox berhasil. Runner QA awal tidak menyalin berkas hash Classic lalu menolak hitungan tes baru karena target 1.047. Keduanya diperbaiki tanpa melewati validasi. Gunakan run 11-47-33-091Z sebagai bukti akhir. PostgreSQL tercatat NOT_RUN dalam suite JSON karena dijalankan melalui suite terpisah. Klaster temporer PostgreSQL telah dihentikan dan dibersihkan.
