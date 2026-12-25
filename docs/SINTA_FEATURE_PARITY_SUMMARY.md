# DEV 0.8 — register kesenjangan SINTA

Manual Admin KUPVA BB 211 halaman, 188 halaman panduan (31 kelompok) dari workbook parity asli. Audit ulang judul/ekstrak manual terhadap modul source DEV 0.7–0.8, PRD v0.2 Post Audit, Business Logic v0.1, Decision Register dan Technical Contracts V1.0. Status per langkah adalah triase berbasis kode, bukan sertifikasi field-by-field, browser UAT atau legal. Tidak ada Figma call.

| Status | Jumlah |
|---|---:|
| AVAILABLE_SIM | 16 |
| DIFFERENT_CONTROL | 21 |
| NOT_IMPLEMENTED | 13 |
| PARTIAL | 105 |
| POLICY_BLOCKED | 33 |

AVAILABLE_SIM = alur inti simulasi tersedia, bukan parity penuh; PARTIAL = subset fitur; DIFFERENT_CONTROL = desain kontrol VALORA berbeda; POLICY_BLOCKED = keputusan/format resmi belum disahkan; NOT_IMPLEMENTED = fitur spesifik belum tersedia.

**0/188 sign-off parity formal**. 14 laporan aplikasi lintas role juga mencakup UKA_STOCK dan GOAML di luar langkah laporan tersendiri dalam manual.

| Kelompok | Status dasar | Catatan |
|---|---|---|
| 01 | PARTIAL | Login dan session; recovery/MFA belum. |
| 02 | PARTIAL | Buat akun, assignment versioned, status dan revoke; reset password admin lain belum. |
| 03 | PARTIAL | Nama, identifier pelaporan, cabang/loket; profil legal, bank dan koordinat belum. |
| 04 | PARTIAL | CIF, KYC versioned, merge, freshness hint; tidak ada import/ekspor CIF Excel atau vault. |
| 05 | PARTIAL | Kurs pecahan/grade dan versi; favorit dan referensi BI belum. |
| 06 | DIFFERENT_CONTROL | Adjustment/transfer terkontrol, reservasi; bukan import/reset stok awal. |
| 07 | PARTIAL | Template nota teks berversi, ID pelapor; counter/pola nomor resmi dan integrasi dikunci. |
| 08 | NOT_IMPLEMENTED | Tipe metadata terbatas; CRUD katalog jenis dokumen belum. |
| 09 | DIFFERENT_CONTROL | Setor/tarik, rekonsiliasi, shift; tidak ada set saldo langsung. |
| 10 | PARTIAL | Watchlist manual sintetis; tidak ada sumber resmi. |
| 11 | AVAILABLE_SIM | BNS draft/reservasi/review/settlement/handover; perwakilan demo baru; tidak semua detail SINTA identik. |
| 12 | POLICY_BLOCKED | Skenario review & checklist manual; ambang resmi dan dokumen asli terkunci. |
| 13 | AVAILABLE_SIM | BNB, cash/bank, split dan review; print browser, bukan seluruh format invoice. |
| 14 | DIFFERENT_CONTROL | CSV/XLSX per grup atomik membuat draft; tidak auto-posting. |
| 15 | PARTIAL | Review maker-checker; edit transaksi review dan vault belum. |
| 16 | DIFFERENT_CONTROL | Arsip draft/koreksi; tidak hapus permanen atau reverse fisik otomatis. |
| 17 | PARTIAL | Jurnal, filter, detail/nota, CSV internal; ZIP invoice belum. |
| 18 | PARTIAL | Detail baris transaksi v3, scope, snapshot; Excel/PDF resmi belum. |
| 19 | PARTIAL | Agregat cabang v3, actual dan status; profit belum. |
| 20 | PARTIAL | Agregat harian v3; drilldown khusus rekap belum. |
| 21 | POLICY_BLOCKED | Case manual saja; ambang resmi belum disahkan. |
| 22 | POLICY_BLOCKED | Case TKT manual, official export terkunci. |
| 23 | POLICY_BLOCKED | Case TKM manual, official export terkunci. |
| 24 | PARTIAL | Riwayat kurs internal; BI/JISDOR dan format resmi belum. |
| 25 | PARTIAL | Checklist transaksi, bukan dokumen asli. |
| 26 | PARTIAL | Leg alokasi/aktual/sisa; metode CASH/BANK, bukan semua metode SINTA. |
| 27 | POLICY_BLOCKED | Preview CIF bertanggal; skema resmi dan ekspor terkunci. |
| 28 | PARTIAL | Agregat cabang/pecahan/grade, distinct tx; drilldown/format ekspor khusus belum. |
| 29 | POLICY_BLOCKED | Ringkasan bulanan actual internal; opening stock, editor dan format resmi belum. |
| 30 | PARTIAL | Dashboard Admin role, quick actions; analitik penuh dan top10 belum. |
| 31 | PARTIAL | Agregat branch, seri harian aktual; filter monitoring dan analisis legal belum lengkap. |
