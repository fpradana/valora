# Register tindak lanjut

| Prioritas | Area | Temuan dan kriteria penyelesaian |
| --- | --- | --- |
| Tinggi | Kesesuaian Figma | Indeks 88:3173 memiliki 177 tautan dan 162 target unik. Sebanyak 13 target punya bukti perbandingan lokal. Sisa 149 memerlukan pembacaan konteks serta pemeriksaan visual lanjutan setelah kuota gratis MCP tersedia. Jangan menganggap status HTTP atau screenshot sebagai persetujuan desain. |
| Tinggi | Detail formulir | Lima langkah draf BNS sudah diuji melalui URL pada semua viewport. Lengkapi bukti visual BNB pada tiap langkah, termasuk validasi per field, deskripsi panjang, perubahan yang belum disimpan dan kondisi gagal. |
| Tinggi | Paritas operasional | Pertahankan tabel lengkap, filter, pemberitahuan simulasi dan tombol sesuai hak akses meskipun mockup lebih ringkas. Paritas terhadap instalasi SINTA eksternal belum diuji. |
| Sedang | Dashboard | Purity masih lebih tinggi daripada mockup dan grafik memuat semua kontrol periode. Aura mempertahankan grafik tambahan, daftar kurs lengkap dan status akun. Periksa ulang komposisi tiap role terhadap frame yang relevan. |
| Sedang | Komponen | Dropdown, input tanggal dan pilihan tertentu masih memakai perilaku native. Audit varian kalender, switch, tooltip, skeleton, status kosong, galat, sukses, drawer, notifikasi dan semua varian fokus. Aset ikon berasal dari pustaka VALORA yang ada. Kesetaraan aset satu per satu belum diverifikasi. |
| Sedang | CSS lama | Bundel lama memuat banyak aturan dengan spesifisitas tinggi. Pindahkan bertahap ke komponen edisi setelah pemeriksaan ulang CSS terhitung, cetak dan akses keyboard. |
| Sedang | Lingkup pengujian | Chromium dengan data sintetis, enam akun, satu akun utama per rute dan dashboard lintas peran. Belum menguji semua permutasi peran, semua jenis laporan, browser lain, perangkat sentuh fisik atau validasi UAT formal. |
| Informasi | Konsol | Pemeriksaan sesi anonim di halaman masuk menghasilkan HTTP 401. Matriks mencatat enam respons pada /api/v1/me dan smoke tema mencatat lima 401 pada halaman masuk. Autentikasi dan kontrak API tetap dipertahankan. |
