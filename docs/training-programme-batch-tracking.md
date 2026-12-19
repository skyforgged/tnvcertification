# Tracking Konten Program Pelatihan — 27 Program

Dokumen ini menjadi sumber tracking status substansi konten program pelatihan. Keberadaan file halaman ID dan EN **tidak otomatis berarti kontennya selesai**.

## Definisi status

| Status | Arti |
|---|---|
| Halaman tersedia | File ID dan EN sudah ada di `src/content/training/`. |
| Konten selesai | Materi substantif dan blok terstruktur untuk kedua bahasa sudah ditulis atau ditinjau; tidak ada placeholder templat yang belum diganti. |
| CI lulus | Quality gates pada commit yang memuat perubahan tersebut selesai dengan status sukses. |
| Belum dikerjakan | Konten program belum masuk batch pengerjaan. |

## Ringkasan progres

| Batch | Nomor | Program | Status konten | Status CI |
|---|---:|---|---|---|
| 1 | 1–9 | 9 Internal Auditor | Selesai | Lulus — Quality gates run #977 (PR #117, batch 1 saja) |
| 2 | 10–18 | 5 Internal Auditor + 4 Lead Auditor | Selesai | Lulus — Quality gates run #981 (PR #118, gabungan batch 1–2) |
| 3 | 19–27 | 9 Lead Auditor | Selesai — 9 pasangan ID/EN diperkaya dengan materi teknis spesifik, 6 area pembelajaran, alur kerja, FAQ, dan CTA | Menunggu Quality gates |

**Aturan urutan:** batch berikutnya hanya dimulai setelah CI batch sebelumnya lulus. Pengayaan tambahan pada halaman yang sudah selesai tidak boleh menggantikan pembuatan konten program yang belum dikerjakan.

## Batch 1 — Internal Auditor (1–9)

| No. | Program | Halaman ID | Halaman EN | Konten |
|---:|---|---|---|---|
| 1 | ISO 50001 | `pelatihan-auditor-internal-iso-50001.md` | `0211-iso-50001-en.md` | Selesai |
| 2 | ISO 9001 | `pelatihan-auditor-internal-iso-9001.md` | `0212-iso-9001-en.md` | Selesai |
| 3 | IATF 16949 | `pelatihan-auditor-internal-iatf-16949.md` | `0202-iatf-16949-en.md` | Selesai |
| 4 | ISO/IEC 17025 | `pelatihan-auditor-internal-iso-17025.md` | `0206-iso-17025-en.md` | Selesai |
| 5 | ISO 22000 | `pelatihan-auditor-internal-iso-22000.md` | `0207-iso-22000-en.md` | Selesai |
| 6 | ISO 22301 | `pelatihan-auditor-internal-iso-22301.md` | `0208-iso-22301-en.md` | Selesai |
| 7 | ISO/IEC 27001 | `pelatihan-auditor-internal-iso-27001.md` | `0209-iso-27001-en.md` | Selesai |
| 8 | ISO 13485 | `pelatihan-auditor-internal-iso-13485.md` | `0203-iso-13485-en.md` | Selesai |
| 9 | ISO 15189 | `pelatihan-auditor-internal-iso-15189.md` | `0205-iso-15189-en.md` | Selesai |

## Batch 2 — Internal Auditor dan Lead Auditor (10–18)

| No. | Program | Halaman ID | Halaman EN | Konten |
|---:|---|---|---|---|
| 10 | Internal Auditor ISO 14001 | `pelatihan-auditor-internal-iso-14001.md` | `0204-iso-14001-en.md` | Selesai; ditinjau, materi substantif telah tersedia |
| 11 | Internal Auditor ISO 45001 | `pelatihan-auditor-internal-iso-45001.md` | `0210-iso-45001-en.md` | Selesai; ditambah latihan audit terapan, how-to, FAQ, CTA |
| 12 | Internal Auditor FSSC 22000 | `pelatihan-auditor-internal-fssc-22000.md` | `0201-fssc-22000-en.md` | Selesai; ditinjau, materi substantif telah tersedia |
| 13 | Internal Auditor cGMP | `pelatihan-auditor-internal-cgmp.md` | `0200-cgmp-en.md` | Selesai; ditinjau, materi substantif telah tersedia |
| 14 | Internal Auditor Migrasi ISO 14001 | `pelatihan-internal-auditor-migrasi-iso-14001.md` | `0213-migrasi-iso-14001-en.md` | Selesai; ditambah latihan audit migrasi, how-to, FAQ, CTA |
| 15 | Lead Auditor ISO 9001 | `pelatihan-lead-auditor-iso-9001.md` | `0214-9001-lead-auditor-en.md` | Selesai; placeholder diperbaiki, simulasi lead audit, how-to, FAQ, CTA |
| 16 | Lead Auditor ISO 14001 | `pelatihan-lead-auditor-iso-14001.md` | `0215-14001-lead-auditor-en.md` | Selesai; placeholder diperbaiki, simulasi lead audit, how-to, FAQ, CTA |
| 17 | Lead Auditor ISO 45001 | `pelatihan-lead-auditor-iso-45001.md` | `0216-45001-lead-auditor-en.md` | Selesai; placeholder diperbaiki, simulasi lead audit, how-to, FAQ, CTA |
| 18 | Lead Auditor ISO 50001 | `pelatihan-lead-auditor-iso-50001.md` | `0217-50001-lead-auditor-en.md` | Selesai; placeholder diperbaiki, simulasi lead audit, how-to, FAQ, CTA |

## Batch 3 — Lead Auditor (19–27)

| No. | Program | Halaman ID | Halaman EN | Konten |
|---:|---|---|---|---|
| 19 | Lead Auditor ISO/IEC 27001 | `pelatihan-lead-auditor-iso-iec-27001.md` | `0218-27001-lead-auditor-en.md` | Selesai; materi ISMS, risiko, SoA, dan Annex A |
| 20 | Lead Auditor ISO 22000 | `pelatihan-lead-auditor-iso-22000.md` | `0219-22000-lead-auditor-en.md` | Selesai; PRP, analisis bahaya, CCP/OPRP, dan ketertelusuran |
| 21 | Lead Auditor ISO 22301 | `pelatihan-lead-auditor-iso-22301.md` | `0220-22301-lead-auditor-en.md` | Selesai; BIA, strategi, dependensi, latihan, dan pemulihan |
| 22 | Lead Auditor IATF 16949 | `pelatihan-lead-auditor-iatf-16949.md` | `0221-iatf-lead-auditor-en.md` | Selesai; CSR, core tools, keselamatan produk, dan pemasok |
| 23 | Lead Auditor ISO 13485 | `pelatihan-lead-auditor-iso-13485.md` | `0222-13485-lead-auditor-en.md` | Selesai; regulasi, lifecycle risk, desain, validasi, dan CAPA |
| 24 | Lead Auditor ISO 15189 | `pelatihan-lead-auditor-iso-15189.md` | `0223-15189-lead-auditor-en.md` | Selesai; proses laboratorium medis dan validitas hasil |
| 25 | Lead Auditor ISO/IEC 17025 | `pelatihan-lead-auditor-iso-iec-17025.md` | `0224-17025-lead-auditor-en.md` | Selesai; kompetensi teknis, ketertelusuran, ketidakpastian, dan validitas hasil |
| 26 | Lead Auditor FSSC 22000 | `pelatihan-lead-auditor-fssc-22000.md` | `0225-fssc-lead-auditor-en.md` | Selesai; PRP sektoral, persyaratan tambahan, food defense/fraud, dan alergen |
| 27 | Lead Auditor cGMP | `pelatihan-lead-auditor-cgmp.md` | `0226-cgmp-lead-auditor-en.md` | Selesai; sistem mutu, integritas data, validasi, deviasi, dan CAPA |

## Catatan validasi

- Batch 1 lulus seluruh pemeriksaan Quality gates pada run #977: Type/Astro, lint, production build, tests, page-image uniqueness, SEO/link audit, dan block-section audit.
- Batch 2 telah ditulis dan diperiksa untuk placeholder serta struktur blok. Quality gates gabungan batch 1–2 lulus pada run #981 di PR #118.
- PR #118 mencakup perubahan batch 1 dan batch 2 agar workflow yang dibatasi ke pull request menuju `main` dapat menjalankan Quality gates pada gabungan perubahan.
- Batch 3: sembilan pasangan halaman ID/EN telah diperbarui dengan enam area pembelajaran yang berbeda, alur kerja lead auditor, FAQ teknis, dan CTA. Materi teknis dibedakan menurut ISO/IEC 27001, ISO 22000, ISO 22301, IATF 16949, ISO 13485, ISO 15189, ISO/IEC 17025, FSSC 22000, dan cGMP.
- Pemeriksaan Quality gates batch 3 belum selesai; jangan menandai batch 3 lulus CI sampai workflow pada commit terakhir berstatus sukses.
