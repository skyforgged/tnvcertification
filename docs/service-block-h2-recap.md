# Rekap isi konten service per entri

Rekap diperbarui 2026-11-30 dari 13 entri di `src/content/services/` pada `upstream/main` `01fa24b`. Tabel di bawah diurutkan dari konten paling sedikit ke paling banyak, sehingga entri yang perlu diperluas berada di atas.

## Temuan singkat

- 13 entri terdiri dari 6 layanan published berbahasa Indonesia, 6 layanan published berbahasa Inggris, dan 1 draft berbahasa Indonesia (CSMS).
- Entri paling minim secara keseluruhan adalah draft CSMS: 3 blok, 2 H2, 6 H3, dan 93 kata isi di luar `hero`. Entri ini tidak tampil di situs publik.
- Entri published paling minim adalah `8 · Sertifikasi Sistem Manajemen Energi ISO 50001` (2.751 kata), disusul `7 · Sertifikasi Sistem Manajemen Keamanan Informasi ISO/IEC 27001` (2.865 kata), `11 · ISO 50001 Energy Management System Certification` (2.878 kata), `12 · ISO/IEC 27001 Information Security Management System Certification` (2.882 kata), `5 · Sertifikasi Sistem Manajemen Keamanan Pangan FSSC 22000` (2.926 kata), dan `6 · Sertifikasi Sistem Manajemen Kesehatan dan Keselamatan Kerja ISO 45001` (2.928 kata).
- Entri paling kaya adalah `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026`: 20 blok, 19 H2, 85 H3, dan 4.178 kata isi di luar `hero`.
- Total seluruh entri: 229 blok, 216 H2 konten, dan 863 H3 konten.
- Dari standar dan layanan yang terdokumentasi sebagai kandidat, ada 7 entri service: 6 layanan published (ISO 9001, ISO 14001, ISO 45001, ISO/IEC 27001, ISO 50001, dan FSSC 22000) serta 1 draft CSMS. Sebanyak 12 standar atau skema tercatat **belum dibuat**; rincinya ada di bagian berikutnya.

Jika yang dicari adalah entri published dengan isi paling sedikit, lihat baris 2 sampai 7. Baris 1 adalah draft dan tidak dipublikasikan.

## Layanan yang belum dibuat

Daftar ini menjawab pertanyaan "layanan apa saja yang belum dibuat". Sumbernya adalah dokumentasi perencanaan, bukan daftar persetujuan layanan. Suatu standar atau skema masuk daftar jika disebut sebagai kandidat layanan di dokumentasi tetapi tidak ada berkas entri di `src/content/services/`.

Sumber pembanding:

- `docs/service-taxonomy-design.md` bagian 3 dan `src/data/certification-schemes.ts`: 12 skema kandidat.
- `docs/sub-menu-certification.md`: 15 submenu referensi sertifikasi.
- `docs/service-catalog.md`: CSMS sebagai layanan terencana.

| # | Standar atau layanan | ID katalog internal | Sumber dokumentasi | Catatan |
|---:|---|---|---|---|
| 1 | ISO 22000 | `iso-22000` | Taksonomi bagian 3; submenu | **Belum dibuat.** Berbeda dengan FSSC 22000 yang sudah punya entri. |
| 2 | ISO 37001 | `iso-37001` | Taksonomi bagian 3 | **Belum dibuat.** |
| 3 | ISO 22301 | `iso-22301` | Taksonomi bagian 3 | **Belum dibuat.** |
| 4 | ISO 13485 | `iso-13485` | Taksonomi bagian 3; submenu | **Belum dibuat.** |
| 5 | ISO/IEC 20000-1 | `iso-iec-20000-1` | Taksonomi bagian 3; submenu | **Belum dibuat.** |
| 6 | ISO/IEC 27701 | `iso-iec-27701` | Taksonomi bagian 3 | **Belum dibuat.** |
| 7 | ISO/IEC 42001 | `iso-iec-42001` | Taksonomi bagian 3 | **Belum dibuat.** |
| 8 | IATF 16949 | Tidak ada | Submenu | **Belum dibuat.** |
| 9 | ISO/IEC 17025 | Tidak ada | Submenu | **Belum dibuat.** Submenu memosisikannya sebagai akreditasi laboratorium, bukan sertifikasi sistem manajemen generik. |
| 10 | AS 9100 / EN 9100 series | Tidak ada | Submenu | **Belum dibuat.** |
| 11 | SA8000 | Tidak ada | Submenu | **Belum dibuat.** |
| 12 | ISO 15189 | Tidak ada | Submenu | **Belum dibuat.** Submenu memosisikannya sebagai akreditasi laboratorium medis. |

Kasus khusus: **ISO 31000** memang tercantum di `docs/sub-menu-certification.md`, tetapi dokumen yang sama menyatakan standar itu adalah pedoman manajemen risiko dan bukan standar sertifikasi. Karena itu ISO 31000 tidak dihitung sebagai layanan yang "belum dibuat" dan tidak seharusnya dibuatkan halaman sertifikasi.

Catatan status: semua skema pada tabel masih berstatus `planned` di `src/data/certification-schemes.ts`, dengan `edition: null` dan catatan verifikasi. Kata **belum dibuat** di sini hanya berarti belum ada entri konten service, bukan rekomendasi untuk langsung membuat atau mempublikasikan halaman. Sebelum entri dibuat, edisi, cakupan akreditasi, otorisasi, dan model layanan harus diverifikasi sesuai `docs/service-taxonomy-design.md`.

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
| 2 | `8 · Sertifikasi Sistem Manajemen Energi ISO 50001 · sertifikasi-iso-50001.md` | id | published | 18 | 17 | 17 | 63 | 2.751 | 2.779 |
| 3 | `7 · Sertifikasi Sistem Manajemen Keamanan Informasi ISO/IEC 27001 · sertifikasi-iso-iec-27001.md` | id | published | 17 | 16 | 16 | 68 | 2.865 | 2.899 |
| 4 | `11 · ISO 50001 Energy Management System Certification · iso-50001-certification.md` | en | published | 18 | 17 | 17 | 63 | 2.878 | 2.904 |
| 5 | `12 · ISO/IEC 27001 Information Security Management System Certification · iso-iec-27001-certification.md` | en | published | 17 | 16 | 16 | 68 | 2.882 | 2.916 |
| 6 | `5 · Sertifikasi Sistem Manajemen Keamanan Pangan FSSC 22000 · sertifikasi-fssc-22000.md` | id | published | 20 | 19 | 19 | 75 | 2.926 | 2.966 |
| 7 | `6 · Sertifikasi Sistem Manajemen Kesehatan dan Keselamatan Kerja ISO 45001 · sertifikasi-iso-45001.md` | id | published | 21 | 20 | 20 | 77 | 2.928 | 2.965 |
| 8 | `13 · FSSC 22000 Food Safety Management System Certification · fssc-22000-certification.md` | en | published | 20 | 19 | 19 | 75 | 3.009 | 3.049 |
| 9 | `10 · ISO 45001 Occupational Health and Safety Management System Certification · iso-45001-certification.md` | en | published | 21 | 20 | 20 | 77 | 3.114 | 3.152 |
| 10 | `2 · Sertifikasi Sistem Manajemen Mutu ISO 9001:2026 · sertifikasi-iso-9001-2026.md` | id | published | 17 | 16 | 16 | 66 | 3.361 | 3.396 |
| 11 | `9 · ISO 9001:2026 Quality Management System Certification · iso-9001-2026-certification.md` | en | published | 17 | 16 | 16 | 66 | 3.658 | 3.698 |
| 12 | `4 · ISO 14001:2026 Environmental Management System Certification · iso-14001-2026-certification.md` | en | published | 20 | 19 | 19 | 74 | 4.057 | 4.092 |
| 13 | `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026 · sertifikasi-iso-14001-2026.md` | id | published | 20 | 19 | 19 | 85 | 4.178 | 4.208 |

## Sumber data

- `src/content/services/*.md`
- `src/content.config.ts` untuk tipe blok yang didukung
- `src/lib/content-validation.ts` untuk aturan turunan H1/H2/H3
- `docs/service-taxonomy-design.md` dan `src/data/certification-schemes.ts` untuk daftar skema kandidat
- `docs/sub-menu-certification.md` untuk daftar submenu sertifikasi
- `docs/service-catalog.md` untuk layanan CSMS yang direncanakan
- Hasil build di `dist/services/` tidak dipakai sebagai dasar tabel ini, karena tabel mengukur isi frontmatter sumber
