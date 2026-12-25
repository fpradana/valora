# DEV 0.26 — review register 188 langkah

Baseline DEV25 Windows 342/342. Seluruh 188 ID dan status dipertahankan, dipetakan ulang ke entrypoint source/test per modul. Manual asli pp12–17 dan 124–129 dibaca ulang (teks). Ini bukan audit field-by-field semua 211 halaman, bukan eksekusi SINTA dan bukan sign-off UAT.

| Modul | Langkah | Status |
|---|---:|---|
| Akses awal | 1 | PARTIAL: 1 |
| Akun KUPVA BB | 4 | PARTIAL: 4 |
| Profil KUPVA BB | 6 | PARTIAL: 6 |
| Data nasabah | 12 | PARTIAL: 12 |
| Kurs valas | 6 | PARTIAL: 5, AVAILABLE_SIM: 1 |
| Stok valas | 9 | DIFFERENT_CONTROL: 9 |
| Pengaturan | 6 | PARTIAL: 2, POLICY_BLOCKED: 3, AVAILABLE_SIM: 1 |
| Jenis dokumen | 1 | PARTIAL: 1 |
| Kas tenant | 4 | DIFFERENT_CONTROL: 4 |
| Daftar watchlist | 3 | PARTIAL: 3 |
| Penjualan BNS | 12 | AVAILABLE_SIM: 7, PARTIAL: 5 |
| BNS threshold | 10 | POLICY_BLOCKED: 10 |
| Pembelian BNB | 15 | AVAILABLE_SIM: 8, PARTIAL: 7 |
| Import transaksi | 4 | DIFFERENT_CONTROL: 4 |
| Worklist review | 11 | PARTIAL: 11 |
| Transaksi terhapus | 6 | DIFFERENT_CONTROL: 6 |
| Transaksi | 8 | PARTIAL: 7, AVAILABLE_SIM: 1 |
| Semua transaksi | 4 | PARTIAL: 4 |
| Transaksi konsolidasi | 4 | PARTIAL: 4 |
| Rekap transaksi | 8 | PARTIAL: 8 |
| Transaksi threshold | 4 | POLICY_BLOCKED: 4 |
| TKT | 3 | POLICY_BLOCKED: 3 |
| TKM | 3 | POLICY_BLOCKED: 3 |
| Laporan kurs | 4 | PARTIAL: 4 |
| Transaksi underlying | 5 | PARTIAL: 5 |
| Metode pembayaran | 5 | PARTIAL: 5 |
| SIPESAT | 4 | POLICY_BLOCKED: 4 |
| Transaksi per pecahan | 5 | PARTIAL: 5 |
| LKU | 6 | POLICY_BLOCKED: 6 |
| Beranda admin | 7 | PARTIAL: 7 |
| Monitoring cabang | 8 | PARTIAL: 8 |

Prioritas konkret: alasan arsip draft saat ini dibuang; identitas utama profil perusahaan belum ada. Keduanya berbeda dari pembalikan transaksi finansial dan verifikasi legal/peta resmi yang tetap dikunci.
