# Rekap isi konten service per entri

Rekap diperbarui 2026-11-30 dari 21 entri di `src/content/services/` pada `upstream/main` `81cb5df`. Tabel di bawah diurutkan dari konten paling sedikit ke paling banyak, sehingga entri yang perlu diperluas berada di atas.

## Temuan singkat

- 21 entri terdiri dari 9 layanan published berbahasa Indonesia, 9 layanan published berbahasa Inggris, 2 draft berbahasa Indonesia (CSMS dan SMK3), dan 1 draft berbahasa Inggris (SMK3).
- Entri paling minim secara keseluruhan adalah draft CSMS: 3 blok, 2 H2, 6 H3, dan 93 kata isi di luar `hero`. Entri ini tidak tampil di situs publik.
- Entri published paling minim adalah `20 · Sertifikasi Sistem Manajemen Kelangsungan Bisnis ISO 22301:2019` (1.925 kata), disusul `18 · Sertifikasi Sistem Manajemen Anti-Penyuapan ISO 37001:2025` (1.932 kata), `21 · ISO 22301:2019 Business Continuity Management System Certification` (1.986 kata), `19 · ISO 37001:2025 Anti-Bribery Management System Certification` (1.997 kata), `14 · Sertifikasi Sistem Manajemen Keamanan Pangan ISO 22000` (2.337 kata), dan `15 · ISO 22000 Food Safety Management System Certification` (2.443 kata).
- Entri paling kaya adalah `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026`: 20 blok, 19 H2, 85 H3, dan 4.178 kata isi di luar `hero`.
- Total seluruh entri: 359 blok, 338 H2 konten, dan 1.295 H3 konten.
- Dari standar dan layanan yang terdokumentasi sebagai kandidat, ada 12 entri service: 9 layanan published (ISO 9001, ISO 14001, ISO 45001, ISO/IEC 27001, ISO 50001, FSSC 22000, ISO 22000, ISO 37001, dan ISO 22301) serta 3 draft (CSMS dan dua draft SMK3). Sebanyak 9 standar atau skema tercatat **belum dibuat**; rincinya ada di bagian berikutnya.

Jika yang dicari adalah entri published dengan isi paling sedikit, lihat baris 3 sampai 6 dan 8 sampai 9. Baris 1, 2, dan 7 adalah draft dan tidak dipublikasikan.

## Layanan yang belum dibuat

Daftar ini menjawab pertanyaan "layanan apa saja yang belum dibuat". Sumbernya adalah dokumentasi perencanaan, bukan daftar persetujuan layanan. Suatu standar atau skema masuk daftar jika disebut sebagai kandidat layanan di dokumentasi tetapi tidak ada berkas entri di `src/content/services/`.

Sumber pembanding:

- `docs/service-taxonomy-design.md` bagian 3 dan `src/data/certification-schemes.ts`: 12 skema kandidat.
- `docs/sub-menu-certification.md`: 15 submenu referensi sertifikasi.
- `docs/service-catalog.md`: CSMS sebagai layanan terencana.

| # | Standar atau layanan | ID katalog internal | Sumber dokumentasi | Catatan |
|---:|---|---|---|---|
| 1 | ISO 13485 | `iso-13485` | Taksonomi bagian 3; submenu | **Belum dibuat.** |
| 2 | ISO/IEC 20000-1 | `iso-iec-20000-1` | Taksonomi bagian 3; submenu | **Belum dibuat.** |
| 3 | ISO/IEC 27701 | `iso-iec-27701` | Taksonomi bagian 3 | **Belum dibuat.** |
| 4 | ISO/IEC 42001 | `iso-iec-42001` | Taksonomi bagian 3 | **Belum dibuat.** |
| 5 | IATF 16949 | Tidak ada | Submenu | **Belum dibuat.** |
| 6 | ISO/IEC 17025 | Tidak ada | Submenu | **Belum dibuat.** Submenu memosisikannya sebagai akreditasi laboratorium, bukan sertifikasi sistem manajemen generik. |
| 7 | AS 9100 / EN 9100 series | Tidak ada | Submenu | **Belum dibuat.** |
| 8 | SA8000 | Tidak ada | Submenu | **Belum dibuat.** |
| 9 | ISO 15189 | Tidak ada | Submenu | **Belum dibuat.** Submenu memosisikannya sebagai akreditasi laboratorium medis. |

Kasus khusus: **ISO 31000** memang tercantum di `docs/sub-menu-certification.md`, tetapi dokumen yang sama menyatakan standar itu adalah pedoman manajemen risiko dan bukan standar sertifikasi. Karena itu ISO 31000 tidak dihitung sebagai layanan yang "belum dibuat" dan tidak seharusnya dibuatkan halaman sertifikasi.

ISO 22000, ISO 37001, dan ISO 22301 sudah dikeluarkan dari daftar karena kini memiliki entri konten service. Statusnya di `src/data/certification-schemes.ts` masih `planned` dengan `edition: null`; ketidaksesuaian antara katalog dan konten ini perlu diverifikasi penulis.

Catatan status: semua sembilan skema pada tabel masih berstatus `planned` di `src/data/certification-schemes.ts`, dengan `edition: null` dan catatan verifikasi. Kata **belum dibuat** di sini hanya berarti belum ada entri konten service, bukan rekomendasi untuk langsung membuat atau mempublikasikan halaman. Sebelum entri dibuat, edisi, cakupan akreditasi, otorisasi, dan model layanan harus diverifikasi sesuai `docs/service-taxonomy-design.md`.

## Cara menghitung

- **Blok** adalah panjang array `blocks` di frontmatter, termasuk `hero`.
- **Non-hero** adalah jumlah blok setelah `hero` dibuang.
- **H2 konten** mengikuti aturan `parseFrontmatterContent` di `src/lib/content-validation.ts`. `hero` menghasilkan H1, bukan H2. `content-section` selalu menghasilkan H2, dengan fallback ke nama tipe bila tanpa judul. `link-grid`, `listing`, `upcoming-schedules`, dan `contact` menghasilkan H2 hanya jika punya `title` atau `eyebrow`. `faq`, `howto`, dan `cta` selalu menghasilkan H2, dengan fallback ke judul standar sesuai bahasa.
- **H3 konten** adalah jumlah `items` pada `content-section` dan `link-grid`, ditambah `steps` pada `howto`.
- **Kata isi** dihitung dari kolom teks editorial pada blok: `eyebrow`, `title`, `description`, `question`, `answer`, `alt`, `caption`, `actionLabel`, `emptyTitle`, `emptyDescription`, `emptyActionLabel`, `label`, `email`, `phone`, dan `address`. Kolom teknis seperti `type`, `id`, `surface`, `layout`, `schema`, `src`, `href`, `url`, `source`, dan `variant` tidak dihitung. Penelusuran bersifat rekursif sampai ke `items` pada `content-section` dan `link-grid` serta `steps` pada `howto`; hanya nilai string di bawah kunci editorial yang dihitung sebagai kata.
- **Kata isi tanpa hero** memakai aturan yang sama dengan blok `hero` dibuang. Ini angka utama untuk menilai kedalaman isi.
- **Kata semua blok** masih menyertakan teks `hero`, terutama judul dan deskripsi pembuka.
- **Status** mengikuti field `draft` di frontmatter. Entri draft tidak boleh dianggap sebagai halaman publik yang sudah lengkap.

## Peringkat per entri

| # | Entri | Bahasa | Status | Blok | Non-hero | H2 | H3 | Kata isi tanpa hero | Kata semua blok |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `1 · Penilaian Contractor Safety Management System (CSMS) · csms-contractor-safety-management-system.md` | id | draft | 3 | 2 | 2 | 6 | 93 | 129 |
| 2 | `16 · Penilaian Penerapan Sistem Manajemen K3 (SMK3) berdasarkan PP 50 Tahun 2012 · penilaian-smk3-pp-50-2012.md` | id | draft | 14 | 13 | 13 | 50 | 1.837 | 1.890 |
| 3 | `20 · Sertifikasi Sistem Manajemen Kelangsungan Bisnis ISO 22301:2019 · sertifikasi-iso-22301.md` | id | published | 17 | 16 | 16 | 56 | 1.925 | 1.975 |
| 4 | `18 · Sertifikasi Sistem Manajemen Anti-Penyuapan ISO 37001:2025 · sertifikasi-iso-37001.md` | id | published | 17 | 16 | 16 | 55 | 1.932 | 1.978 |
| 5 | `21 · ISO 22301:2019 Business Continuity Management System Certification · iso-22301-certification.md` | en | published | 17 | 16 | 16 | 56 | 1.986 | 2.035 |
| 6 | `19 · ISO 37001:2025 Anti-Bribery Management System Certification · iso-37001-certification.md` | en | published | 17 | 16 | 16 | 55 | 1.997 | 2.045 |
| 7 | `17 · SMK3 Implementation Assessment under Government Regulation No. 50 of 2012 · smk3-implementation-assessment.md` | en | draft | 14 | 13 | 13 | 50 | 2.025 | 2.082 |
| 8 | `14 · Sertifikasi Sistem Manajemen Keamanan Pangan ISO 22000 · sertifikasi-iso-22000.md` | id | published | 17 | 16 | 16 | 55 | 2.337 | 2.388 |
| 9 | `15 · ISO 22000 Food Safety Management System Certification · iso-22000-certification.md` | en | published | 17 | 16 | 16 | 55 | 2.443 | 2.495 |
| 10 | `8 · Sertifikasi Sistem Manajemen Energi ISO 50001 · sertifikasi-iso-50001.md` | id | published | 18 | 17 | 17 | 63 | 2.751 | 2.779 |
| 11 | `7 · Sertifikasi Sistem Manajemen Keamanan Informasi ISO/IEC 27001 · sertifikasi-iso-iec-27001.md` | id | published | 17 | 16 | 16 | 68 | 2.865 | 2.899 |
| 12 | `11 · ISO 50001 Energy Management System Certification · iso-50001-certification.md` | en | published | 18 | 17 | 17 | 63 | 2.878 | 2.904 |
| 13 | `12 · ISO/IEC 27001 Information Security Management System Certification · iso-iec-27001-certification.md` | en | published | 17 | 16 | 16 | 68 | 2.882 | 2.916 |
| 14 | `5 · Sertifikasi Sistem Manajemen Keamanan Pangan FSSC 22000 · sertifikasi-fssc-22000.md` | id | published | 20 | 19 | 19 | 75 | 2.926 | 2.966 |
| 15 | `6 · Sertifikasi Sistem Manajemen Kesehatan dan Keselamatan Kerja ISO 45001 · sertifikasi-iso-45001.md` | id | published | 21 | 20 | 20 | 77 | 2.928 | 2.965 |
| 16 | `13 · FSSC 22000 Food Safety Management System Certification · fssc-22000-certification.md` | en | published | 20 | 19 | 19 | 75 | 3.009 | 3.049 |
| 17 | `10 · ISO 45001 Occupational Health and Safety Management System Certification · iso-45001-certification.md` | en | published | 21 | 20 | 20 | 77 | 3.114 | 3.152 |
| 18 | `2 · Sertifikasi Sistem Manajemen Mutu ISO 9001:2026 · sertifikasi-iso-9001-2026.md` | id | published | 17 | 16 | 16 | 66 | 3.361 | 3.396 |
| 19 | `9 · ISO 9001:2026 Quality Management System Certification · iso-9001-2026-certification.md` | en | published | 17 | 16 | 16 | 66 | 3.658 | 3.698 |
| 20 | `4 · ISO 14001:2026 Environmental Management System Certification · iso-14001-2026-certification.md` | en | published | 20 | 19 | 19 | 74 | 4.057 | 4.092 |
| 21 | `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026 · sertifikasi-iso-14001-2026.md` | id | published | 20 | 19 | 19 | 85 | 4.178 | 4.208 |

## Sumber data

- `src/content/services/*.md`
- `src/content.config.ts` untuk tipe blok yang didukung
- `src/lib/content-validation.ts` untuk aturan turunan H1/H2/H3
- `docs/service-taxonomy-design.md` dan `src/data/certification-schemes.ts` untuk daftar skema kandidat
- `docs/sub-menu-certification.md` untuk daftar submenu sertifikasi
- `docs/service-catalog.md` untuk layanan CSMS yang direncanakan
- Hasil build di `dist/services/` tidak dipakai sebagai dasar tabel ini, karena tabel mengukur isi frontmatter sumber
