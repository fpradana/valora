# VALORA BETA 0.1 Alpha 1 — panduan tester lokal

Build internal 0.99.100. Kandidat pengujian lokal, **belum closed beta publik**. Hanya data sintetis; tidak untuk melakukan transaksi finansial, verifikasi identitas nyata atau pelaporan resmi.

## Mulai
1. Operator teknis menyiapkan instalasi lokal sesuai README dan SETUP_POSTGRES/START_VALORA (gunakan database baru yang terisolasi). Tester tidak perlu mengubah environment, database atau konfigurasi keamanan.
2. Masuk menggunakan akun latihan sesuai role yang diberikan secara terpisah. Jangan membagikan kata sandi atau secret.
3. Periksa unit aktif, role, dan label simulasi. Buka Pusat bantuan untuk panduan role.
4. Coba workflow normal, input salah, batal, refresh, kembali, dan batas akses. Gunakan contoh data latihan. Jangan unggah dokumen asli.

## Skenario per role
| Role | Latihan |
|---|---|
| Teller | Dashboard, kurs, stok dan kas; buat BNS/BNB, pilih nasabah, isi valuta, pembayaran, dokumen, konfirmasi; periksa jurnal. |
| Manager | Review transaksi, stok, kas, rekonsiliasi, akuntansi dan monitoring. |
| Compliance | KYC, screening, AML, threshold, underlying, LKU, snapshot dan ekspor latihan. Jangan mengirim laporan resmi. |
| Admin | Pengguna, role, organisasi, master data, legal, konfigurasi seri nota, audit, dan review feedback. |
| Owner | Ringkasan dan laporan agregat; review feedback; persetujuan recovery MFA pada akun latihan yang memenuhi syarat. |

## Kirim feedback
Gunakan tombol Feedback dari halaman tempat masalah terjadi. Pilih Bug, Fitur belum tersedia, Kesulitan penggunaan, Perbedaan dengan SINTA, atau Saran improvement. Isi deskripsi 10–1.000 karakter, konfirmasi data sintetis, dan simpan referensi setelah sukses. Contoh: “DEMO: pada langkah pembayaran BNS, pilih metode Bank lalu kembali; pilihan tidak tampil seperti yang diharapkan.”

Sistem menyimpan versi build, role, pola route tanpa ID atau query, kategori, deskripsi yang Anda tulis, waktu, status, dan metadata scope internal. Tidak mengambil screenshot, form, nominal atau kredensial otomatis. Jangan masukkan informasi pribadi, kata sandi, TOTP, recovery code, data nasabah, rekening, file asli, ataupun informasi rahasia pada deskripsi. Free text tidak dapat dijamin bebas informasi sensitif oleh aplikasi.

Pusat bantuan menampilkan feedback sendiri; Admin dan Owner dapat meninjau feedback dalam scope tenant aktif serta mengubah status Baru / Ditinjau / Selesai. Apabila respons kirim tidak pasti, periksa riwayat dan status operasi sebelum mencoba ulang. Tidak ada pengiriman eksternal, notifikasi email, atau sinkronisasi lintas tenant.

## Batasan distribusi
Tester eksternal belum memperoleh link atau akun personal melalui Alpha 1. Sebelum distribusi: sediakan tenant sintetis per tester/kelompok, kredensial unik, hapus petunjuk akun demo dari login publik, HTTPS, origin yang tervalidasi, kontrol akses, reset/backup, pemeriksaan security, final feature acceptance SINTA, dan QA runtime. Mode lokal tetap dibatasi. Formal UAT belum dilakukan.
