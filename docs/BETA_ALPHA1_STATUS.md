# VALORA BETA 0.1 Alpha 1 | 0.99.100

## Implementasi
- Topbar Feedback, modal native dengan kategori, deskripsi, konfirmasi data sintetis, validasi inline, referensi setelah sukses. Tidak ada upload atau pengambilan data halaman otomatis.
- Route metadata dinormalisasi dari registry App Router (pola, tanpa ID dan query). Server memvalidasi route terhadap role, menentukan tenant/actor/version sendiri, dan menolak field tambahan.
- Canonical collection beta_feedback, migrasi 0020; constraint lama diselaraskan mengikuti migration-plan9999. Backup validates shape; mutations melalui idempotency dan transaksi store yang sudah ada. Rate limit lima kiriman per akun per menit, maksimum 5000 record per tenant. Audit event tidak menyimpan deskripsi.
- Inbox pada Pusat bantuan otomatis memuat hasil, filter status dan pagination 20/baris; pengirim melihat scope sendiri, Admin/Owner meninjau scope tenant, optimistic revision. Free-text feedback tetap perlu disiplin data sintetis.
- Panduan role dan label beta di login/help/footer. Internal build 0.99.100 dipilih agar namespace PostgreSQL QA99 dan deployment lokal lama tetap kompatibel.

## Bukti
- Baseline 0.99.99 Windows: 1.160/1.160 (847 unit/HTTP, 247 main, 7 rich, 43 PG, 16 security).
- Alpha 1: split local evidence 635 completed before timeout + 221 completed remainder, 3 repeated, 853 unique passing cases; all 847 baseline names retained, six new. Targeted 15/15. Final cosmetic/UI auto-load polish received targeted rerun and syntax parsing, not a fresh complete suite. No production build, actual PostgreSQL, or actual Playwright rerun.
- Added one browser case and one PG integration case. Target 853+248+7+44+16 = 1168. New migration must be verified on PostgreSQL including reapply and backup/restore. Formal UAT NOT_RUN.
- Actual prior QA archive contains 212 screenshots; reviewed 8 selected at overview scale. Dashboard hierarchy and login inline errors appear consistent; mobile wizard is long, LKU and compliance screens dense, underlying detail long. Need full-resolution review across 212, new Alpha screenshot and actual interactions; not a visual acceptance pass.

## Next release blockers
1. Re-audit remaining SINTA field/workflow details; no parity 100% claim. Remaining period-based invoice pattern/reset and LKU opening balance/annual draft status require design and acceptance. Official regulatory exports remain blocked.
2. Final visual acceptance and role-based critical workflow checks with candidate users.
3. Tester provisioning, isolated tenants, local backup/reset, secure minimal closed beta hosting with unique credentials and removal of demo login hints. No public access in this build.
4. Runtime QA standard and security, plus feedback PG/browser tests. Formal UAT 0/218. No real financial data or production use.
