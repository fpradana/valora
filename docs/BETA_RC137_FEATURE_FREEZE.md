# RC137 — Feature freeze / daftar review wajib

Usulan urutan pengerjaan, bukan perubahan status acceptance atau izin menunda fitur SINTA. Semua 188 langkah tetap harus diterima berdasarkan bukti aktual. Fokus hanya pada defect dan kebutuhan parity; improvement baru di luar scope beta ditunda.

## Release blocker lintas modul

- CLOSED (source + regression): package/runtime versi tidak sama; target gate kedaluwarsa.
- OPEN: production build, typecheck, PostgreSQL, browser, dedicated security, hosting dan review operator.
- OPEN: 188 acceptance manual dan 218 UAT; 103 langkah perlu detail review. Tidak ada persetujuan formal.
- LOCKED: data/uang nyata, submission regulator, layanan resmi yang belum tervalidasi. Jangan membuat kode regulator atau hasil screening resmi dari asumsi.

- CLOSED (synthetic scope only): preflight RC131 PASS on all seven stages, including both seeds, integrity and cleanup. RC130 interruption cause not confirmed. Tidak mengubah status acceptance.

- CLOSED (source + local regression): incorrect recent-history ordering in shared BNS/BNB wizard; missing explicit follow-up attention for escalated manual compliance cases. Affected steps 11-069, 13-093, 15-121 remain partial. RC131 preflight is historical; not rerun on RC132.

- CLOSED (source + local targeted tests): stock advisory missing available denomination total, invalid response handling and explicit recovery for confirmed rate/stock rejection. Steps 11-071, 11-077, 13-102 remain partial. Approval workflow and financial engine unchanged.

- CLOSED (source + targeted tests): failed rejection no longer changes review status before checking payment/handover; stock release is prevalidated for rejection and cancellation. Steps 15-112 and 15-122 remain partial.

- CLOSED (source + local regression): single rate inactive/unsafe version and retained amount checks; KYC branch binding, scoped merge dependencies and active screening candidate. Nine steps strengthened, not accepted.

- CLOSED (source + local regression): report client rejects malformed columns/cells; stored snapshot metrics constrained; SQL monitoring validates uniqueness and arithmetic before publication. 9 P1 steps strengthened, acceptance pending.

## Prioritas review 103 langkah parsial

### P0 — transaksi, identitas, approval dan kontrol (50 langkah)

- **Data nasabah** (12): 04-019, 04-020, 04-021, 04-022, 04-023, 04-024, 04-025, 04-026, 04-027, 04-028, 04-029, 04-030.
- **Kurs valas** (5): 05-032, 05-034, 05-035, 05-036, 05-037.
- **Penjualan BNS** (5): 11-069, 11-071, 11-075, 11-076, 11-077.
- **Pembelian BNB** (7): 13-093, 13-094, 13-095, 13-101, 13-102, 13-104, 13-105.
- **Worklist review** (11): 15-112, 15-113, 15-114, 15-115, 15-116, 15-117, 15-118, 15-119, 15-120, 15-121, 15-122.
- **Transaksi** (7): 17-131, 17-132, 17-133, 17-134, 17-136, 17-137, 17-138.
- **Daftar watchlist** (3): 10-063, 10-064, 10-065.

### P1 — laporan, rekonsiliasi dan monitoring (38 langkah)

- **Semua transaksi** (4): 18-140, 18-141, 18-142, 18-143.
- **Transaksi konsolidasi** (4): 19-144, 19-145, 19-146, 19-147.
- **Rekap transaksi** (8): 20-148, 20-149, 20-150, 20-151, 20-152, 20-153, 20-154, 20-155.
- **Laporan kurs** (4): 24-166, 24-167, 24-168, 24-169.
- **Metode pembayaran** (5): 26-175, 26-176, 26-177, 26-178, 26-179.
- **Transaksi per pecahan** (5): 28-184, 28-185, 28-186, 28-187, 28-188.
- **Monitoring cabang** (8): 31-204, 31-205, 31-206, 31-207, 31-208, 31-209, 31-210, 31-211.

### P2 — administrasi dan informasi (15 langkah)

- **Profil KUPVA BB** (6): 03-012, 03-013, 03-014, 03-015, 03-016, 03-017.
- **Pengaturan** (1): 07-049.
- **Jenis dokumen** (1): 08-056.
- **Beranda admin** (7): 30-196, 30-197, 30-198, 30-199, 30-200, 30-201, 30-202.

## Kriteria keluar feature freeze

1. Jalankan workflow inti dari seed baru, dengan role dan scope yang benar; selesaikan defect penghalang.
2. Review tiap langkah terhadap ekstraksi manual dan bukti aktual; tidak otomatis menyamakan alternatif dengan parity.
3. Jalankan seluruh QA final pada versi kandidat yang sama. Tidak memakai hasil RC131 jika source telah berubah.
4. Jalankan gate formal dan persetujuan operator sebelum publikasi closed beta.

## Rencana batch menuju closed beta (estimasi bersyarat)
- RC134: review decision and reservation integrity.
- RC135: remaining P0 review and defects, especially KYC/rates/Compliance.
- RC136: P1 reporting and monitoring.
- RC137: P2 administration, feature freeze.
- RC138: final QA, manual acceptance, UAT and hosting rehearsal.
- RC139–141: defect-fix reserve if needed.
No fixed release promise; unresolved critical defects or missing runtime evidence may require more batches. All official decisions and real-data/real-money use remain locked.

## RC135 handoff P0
50 partial P0 rows reviewed against stored matrix; all their source anchors exist. Source review does not establish actual runtime parity. Remaining P0 gaps and official-policy limitations are retained for acceptance; no gap waived. Next batch RC136 reports, RC137 administration and feature freeze, RC138 final QA rehearsal, reserve defect-fix builds as needed.

## RC137 P2 handoff and feature freeze
- CLOSED (source and local targeted tests): dashboard nested profile and catalogue mutation validation, contact preflight, redacted document catalogue timeline. Five steps strengthened, fifteen P2 source anchors checked.
- Feature scope frozen for QA; no new cosmetic features. This is not release approval or proof that all mandatory workflows exist.
- RC138 starts actual QA and deployment rehearsal. Fix any mandatory missing workflow and critical defect before release; do not defer solely to meet a version number.
- All 188 manual steps and 218 UAT remain unaccepted. 103 partial rows retained. Official operations, real data/money and regulator submission remain locked.
- Hosting prerequisites: operator-provided environment, dependencies, PostgreSQL, trusted TLS and DNS, isolated synthetic sandbox.
