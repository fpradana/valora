# VALORA UI 1.0 — visual refinement candidate

**Build 0.99.139-ui.1** · Lanjutan UX 0.1; RC139 asli tidak ditimpa. Fokus UI, bukan perubahan UX/workflow.

## Perubahan
- CSS layar: visual rhythm, panel, tipografi, kontrol, status, tabel, modal/drawer, login, dashboard dan grafik; aturan khusus jurnal, customer/KYC, operasi kas/stok, laporan, admin, compliance, kurs, audit, invoice, dan bantuan.
- Koreksi margin ganda KPI dashboard dan customer/operasional; pagination 44 × 44 px; empty state compact dengan padding responsif; alignment dropdown/picker dari UX 0.1 dipertahankan.
- Pusat bantuan: class presentasi daftar dan catatan. Tidak ada perubahan flow, routing, API, database, perhitungan, RBAC, atau isi panduan. CSS tambahan dibatasi pada media screen untuk menghindari perubahan cetak.
- Perubahan CSS berupa layer presentasi terpisah, bukan refactor total stylesheet historis. Tidak menambahkan dependency atau font eksternal.

## Jalankan lokal
Ekstrak ke folder baru. Dari folder project pada CMD Windows:

```cmd
npm.cmd install
npm.cmd run seed:rich
npm.cmd run dev
```

Buka http://127.0.0.1:3000. Ikuti README baseline untuk PostgreSQL dan akun sintetis. Jangan seed pada database kerja yang sudah ada. Versi ini untuk review lokal, bukan deployment publik.

## Pengujian dan batasan
- Node: 94 unit test UI, routing, dan accessibility lulus.
- Chromium: 19/19 skrip fixture lama lulus, 524 catatan PASS (termasuk overlap) dan 48/48 skenario tambahan lulus. Rincian hasil/log dalam arsip bukti visual. Fixture adalah HTML representatif yang memakai CSS aplikasi, bukan runtime Next.js, API atau RBAC.
- Dependency npm tidak bisa diunduh di lingkungan ini (EAI_AGAIN). Production build, aplikasi aktif, QA browser end-to-end, screenshot seluruh 59 route dan tes PostgreSQL belum dijalankan ulang.
- 59 pola route ada pada `docs/UI_1.0_ROUTE_MATRIX.md`; semuanya masih perlu verifikasi runtime. Dataset showcase tidak dipakai untuk fixture baru.
- Jangan menganggap kandidat ini final secara acceptance; belum ada klaim 100% visual quality, kelulusan WCAG, atau validasi piksel seluruh state.

## Reproduksi fixture (opsional)
Pada lingkungan Python + Playwright + Chromium:

```sh
python scripts/ui-visual-suite.py --out visual-check
python scripts/ui-extra-fixture.py --out visual-extra
```

Skrip fixture lama menggunakan Chromium lokal; pada Windows mungkin perlu menyesuaikan path executable masing-masing skrip. Gunakan QA asli aplikasi untuk keputusan rilis.

## UI 1.6 — detail refinement
See `docs/UI16_DETAIL_REFINEMENT.md` for reference-driven visual changes, tested scope and limitations. Build 0.99.139-ui.7.

## UI 1.7 — Reference-led composition and detail
See `docs/UI17_REFERENCE_DETAIL.md` for changes and verification limitations. Build 0.99.139-ui.8.
