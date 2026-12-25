# VALORA BETA 0.1 Alpha 3 — Local tester runbook

Build internal 0.99.102. **Simulasi lokal, bukan hosting publik, bukan transaksi riil.**

## Persiapan (operator)
Ekstrak ZIP ke folder privat yang baru. Jangan gunakan folder instalasi lama atau folder yang berisi `.env*` selain `.env.example`. Node.js 22.9+ diperlukan; install dependency terlebih dahulu.

```powershell
npm.cmd install
npm.cmd pkg get version
npm.cmd run beta:local -- create tester-001
npm.cmd run beta:local -- start tester-001
```

Buka `http://127.0.0.1:3000` pada perangkat yang menjalankan server. Untuk port lain: `npm.cmd run beta:local -- start tester-001 3001`. Server hanya bind loopback, menggunakan Next dev. Ini bukan installer mandiri atau production build. Jangan tunnel atau expose port, forward host, ataupun menggunakan reverse proxy publik. Tidak memerlukan PostgreSQL untuk jalur lokal ini; QA PostgreSQL reguler tetap wajib.

Setiap ID membuat direktori baru `private-beta/<id>/` dengan 18 transaksi latihan (seed standar), 8 akun role demo dengan password acak unik, secret MFA unik dan initial backup. ID yang sudah ada ditolak. `PRIVATE-ACCOUNTS.json` berisi password awal (plaintext untuk handoff); berikan hanya kredensial role yang diperlukan melalui kanal privat. Jangan kirim keseluruhan file kepada peserta. Jangan kirim `manifest.json`, direktori data atau backup kepada peserta lain. Pada Windows pastikan folder memiliki ACL khusus akun operator; mode file POSIX bukan pengganti ACL Windows. Ubah password setelah handoff bila sesuai. File handoff hanya mencatat password awal dan tidak mengikuti perubahan password; setelah selesai handoff simpan di tempat privat atau hapus file tersebut. Simpan manifest dengan aman karena memuat kunci MFA. Initial backup tanpa manifest yang cocok tidak menjamin pemulihan kredensial MFA.

Satu instance aktif per folder source; hentikan dengan Ctrl+C sebelum berganti ID. Gunakan browser profile terpisah untuk peserta/instance dan tutup sesi sebelumnya (cookie loopback tidak terisolasi berdasarkan port). Jangan menjalankan launcher lain atau server lama terhadap direktori data yang sama. Lock tersisa akibat crash tidak dihapus otomatis; operator harus memastikan tidak ada proses aktif sebelum menanganinya. Jangan mengubah file state manual.

## Backup dan reset non-destruktif
Hentikan server. Jalankan:

```powershell
npm.cmd run beta:local -- backup tester-001
npm.cmd run beta:local -- create tester-001-reset1
npm.cmd run beta:local -- start tester-001-reset1
```

Backup memakai validasi state dan checksum, tanpa sesi aktif, tetap memuat hash kredensial dan data latihan. Simpan backup dan manifest privat; backup baru tidak menimpa file lama. Reset = sandbox baru, akun dan secret baru; sandbox sebelumnya tetap tersimpan, termasuk feedback. Tidak ada restore otomatis/operasi penghapusan. Ini belum merupakan prosedur disaster recovery teruji. Feedback lokal tidak otomatis terkumpul di server pusat: operator dapat meninjau inbox Admin/Owner dan menyalin deskripsi sintetis yang relevan secara manual tanpa membagikan state. Jangan memasukkan data pribadi asli atau kredensial ke feedback.

## Kebijakan keamanan
Mode simulation, strict session binding, TTL 8 jam, idle 30 menit dengan perpanjangan eksplisit, persona login dinonaktifkan. MFA dapat diaktifkan pengguna, bukan wajib untuk semua role. Environment anak dibatasi dan tidak membaca URL PostgreSQL lama; startup menolak file `.env` proyek. Tidak ada integrasi regulator aktif. Tidak ada perubahan financial engine, skema, atau RBAC.

## Gate sebelum closed beta berbasis link
Alpha 3 belum menggantikan kebutuhan hosting HTTPS, origin/host allowlist, cookie secure, database dan kredensial tester terisolasi, backup/restore teruji, rate limit, serta operator feedback. Local-only guard masih berlaku. Jangan membuka akses Internet dengan melepas guard. Final SINTA feature acceptance, visual runtime, serta QA Alpha 2/3 belum selesai. Untuk uji Windows jalankan RUN_PG_ALL_QA.cmd dan RUN_SECURITY_PG_QA.cmd; jalankan smoke provisioning lokal di atas sebagai acceptance terpisah.
