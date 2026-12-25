# Perubahan visual V1.7 — 11 Desember 2026

- Menambahkan tiga stylesheet dengan batas tema dan media layar di app/editions. CSS lama tetap dimuat untuk komponen yang belum dimigrasi. Modul Classic yang diuji dengan hash tidak diubah.
- Memasang lima keluarga font lokal melalui Fontsource. Purity menggunakan Plus Jakarta Sans dan IBM Plex Mono. Aura menggunakan Instrument Sans, Space Grotesk dan Geist Mono.
- Memisahkan status sidebar per edisi. Aura mulai dengan dock ringkas berlabel dan dapat diperluas untuk pencarian.
- Menata ulang dashboard Teller. Purity memasangkan kas dengan pilihan BNS dan BNB serta grafik area dua seri. Aura menempatkan pilihan transaksi, posisi kas, riwayat, antrean dan akses cepat dalam bidang terpisah. Grafik tambahan tetap tersedia.
- Menambahkan arah arus valuta pada kartu Purity dan daftar lima tahap pada halaman penukaran Aura. Draft, nominal, tombol dan callback tetap berasal dari aplikasi.
- Menyesuaikan presentasi tabel, katalog laporan, filter, input, dialog, notifikasi, status fokus dan validasi. Pengurutan dan pagination tetap memakai pengendali terdahulu.
- Menambahkan register Figma, pengujian empat kasus, matriks Playwright, galeri lokal dan perbandingan visual. Runner QA kini menyertakan berkas hash Classic dan register rute. Jumlah eksak tes diperbarui dari 1.047 menjadi 1.072 berdasarkan 1.068 tes baseline dan empat tes baru. Ketentuan nol gagal dan nol skip tetap berlaku.
- Pengarsipan QA Windows menggunakan tar.exe karena modul Compress-Archive tidak tersedia dalam proses QA. Versi aplikasi dan kontrak backend tidak diubah.
