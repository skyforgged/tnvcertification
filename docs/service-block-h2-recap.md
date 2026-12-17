# Rekap isi konten service per entri

Rekap diperbarui 2026-11-30 dari 40 entri di `src/content/services/` setelah publikasi AS9100 / EN9100, SA8000, ISO 15189, ISO/IEC 17025, dan CSMS bahasa Inggris. Tabel peringkat utama masih merekap 31 entri awal; sembilan entri tambahan ditampilkan pada bagian tambahan terbaru.

## Temuan singkat

- 40 entri terdiri dari 20 layanan published berbahasa Indonesia dan 20 layanan published berbahasa Inggris. Tidak ada entri yang berstatus draft; CSMS kini memiliki pasangan bahasa Inggris yang dipublikasikan.
- Entri paling minim adalah pasangan CSMS: `1 · Penilaian Contractor Safety Management System (CSMS)` (5 blok, 4 H2, 14 H3, 280 kata isi di luar `hero`) dan `90 · Contractor Safety Management System (CSMS) Readiness Assessment` (5 blok, 4 H2, 14 H3, 342 kata isi di luar `hero`). Keduanya kini tampil di situs publik.
- Dua entri ISO/IEC 27701 yang ditambahkan upstream pada putaran ini sudah ikut dipublikasikan: 12 blok, 11 H2, dan 38 H3 per entri, dengan 1.142 kata (ID) serta 1.200 kata (EN) di luar `hero`.
- Dua entri ISO/IEC 20000-1 yang ditambahkan upstream setelah putaran awal juga ikut dipublikasikan: 13 blok, 12 H2, dan 44 H3 per entri, dengan 1.561 kata (ID) serta 1.639 kata (EN) di luar `hero`.
- Dua entri IATF 16949 yang ditambahkan upstream sebagai draft kini dipublikasikan: 12 blok, 11 H2, dan 46 H3 per entri, dengan 1.657 kata (ID) serta 1.701 kata (EN) di luar `hero`.
- Peringkat kata rinci pada tabel berikut masih merekap 31 entri awal sebelum penambahan AS9100 / EN9100, SA8000, ISO 15189, ISO/IEC 17025, dan CSMS EN; sembilan entri baru ditampilkan terpisah di bagian tambahan terbaru dan belum dimasukkan ke urutan kata.
- Entri paling kaya adalah `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026`: 20 blok, 19 H2, 85 H3, dan 4.178 kata isi di luar `hero`.
- Dua entri AS9100 / EN9100 masing-masing memiliki 11 blok, 10 H2, dan 34 H3. Dua entri SA8000:2026 masing-masing memiliki 12 blok, 11 H2, dan 51/50 H3. Dua entri ISO 15189:2022 dan dua entri ISO/IEC 17025:2017 masing-masing memiliki 13 blok, 12 H2, dan 45 H3.
- Total seluruh entri: 596 blok, 556 H2 konten, dan 2.115 H3 konten.
- Seluruh 40 entri kini published, mencakup ISO 9001, ISO 14001, ISO 45001, ISO/IEC 27001, ISO 50001, FSSC 22000, ISO 22000, ISO 37001, ISO 22301, ISO 13485, ISO/IEC 20000-1, ISO/IEC 27701, ISO/IEC 42001, IATF 16949, AS9100 / EN9100, SA8000, ISO 15189, ISO/IEC 17025, CSMS, dan SMK3. Seluruh kandidat pada daftar submenu kini memiliki entri konten; ISO 31000 tetap dikecualikan karena merupakan pedoman, bukan standar sertifikasi.

Jika yang dicari adalah entri dengan isi paling sedikit, lihat baris 1 sampai 4. Kedua entri CSMS masih jauh lebih ringan daripada entri lain dan menjadi kandidat utama untuk diperluas.

## Layanan yang belum dibuat

Daftar ini menjawab pertanyaan "layanan apa saja yang belum dibuat". Sumbernya adalah dokumentasi perencanaan, bukan daftar persetujuan layanan. ISO 15189 dan ISO/IEC 17025 kini memiliki halaman fasilitasi akreditasi bilingual. Suatu standar atau skema masuk daftar jika disebut sebagai kandidat layanan di dokumentasi tetapi tidak ada berkas entri di `src/content/services/`.

Sumber pembanding:

- `docs/service-taxonomy-design.md` bagian 3 dan `src/data/certification-schemes.ts`: 12 skema kandidat.
- `docs/sub-menu-certification.md`: 15 submenu referensi sertifikasi.
- `docs/service-catalog.md`: CSMS sebagai layanan terencana.

| # | Standar atau layanan | ID katalog internal | Sumber dokumentasi | Catatan |
|---:|---|---|---|---|
| — | Tidak ada | — | — | Seluruh kandidat standar yang tercantum pada daftar submenu kini memiliki entri konten. CSMS kini tersedia dalam bahasa Indonesia dan Inggris. ISO 31000 tetap dikecualikan karena merupakan pedoman, bukan standar sertifikasi. |



Kasus khusus: **ISO 31000** memang tercantum di `docs/sub-menu-certification.md`, tetapi dokumen yang sama menyatakan standar itu adalah pedoman manajemen risiko dan bukan standar sertifikasi. Karena itu ISO 31000 tidak dihitung sebagai layanan yang "belum dibuat" dan tidak seharusnya dibuatkan halaman sertifikasi.

AS9100 / EN9100, IATF 16949, ISO/IEC 20000-1, ISO/IEC 27701, ISO/IEC 42001, ISO 22000, ISO 37001, ISO 22301, dan ISO 13485 sudah dikeluarkan dari daftar karena kini memiliki entri konten service. Seluruh 12 skema di `src/data/certification-schemes.ts` kini mencatat `status: planned` (persetujuan/otorisasi skema masih menunggu verifikasi) dan `serviceContent: published` (halaman informasi layanan ID/EN sudah tayang) dengan `serviceIds` yang mereferensikan entri tersebut; `edition` tetap `null`.

Catatan status: seluruh 12 skema di `src/data/certification-schemes.ts` kini memisahkan dua hal yang sebelumnya ambigu — `status: planned` berarti persetujuan/otorisasi skema masih menunggu verifikasi, sedangkan `serviceContent: published` berarti halaman informasi layanan ID/EN sudah tayang dan ditandai lewat `serviceIds`. Keduanya tidak saling menimpa: halaman informasi boleh tayang sebagai referensi tanpa pernyataan bahwa layanan telah disetujui atau tersedia secara komersial. Kata **belum dibuat** di tabel di atas hanya berarti belum ada entri konten service, bukan rekomendasi untuk langsung membuat atau mempublikasikan halaman. Sebelum `status` diubah menjadi `active` atau `edition` diisi, edisi, cakupan akreditasi, otorisasi, dan model layanan harus diverifikasi sesuai `docs/service-taxonomy-design.md`.

## Tambahan terbaru — AS9100 / EN9100

| Entri | Bahasa | Status | Blok | H2 | H3 |
|---|---|---|---:|---:|---:|
| `34 · Layanan Sertifikasi Sistem Manajemen Mutu Dirgantara AS9100 / EN9100 · layanan-sertifikasi-as9100-en9100.md` | id | published | 11 | 10 | 34 |
| `35 · AS9100 / EN9100 Aerospace Quality Management System Certification Services · as9100-en9100-certification-services.md` | en | published | 11 | 10 | 34 |

## Tambahan terbaru — SA8000:2026

| Entri | Bahasa | Status | Blok | H2 | H3 |
|---|---|---|---:|---:|---:|
| `36 · Layanan Sertifikasi SA8000:2026 untuk Pekerjaan Layak · layanan-sertifikasi-sa8000.md` | id | published | 12 | 11 | 51 |
| `37 · SA8000:2026 Certification Services for Decent Work · sa8000-certification-services.md` | en | published | 12 | 11 | 50 |

## Tambahan terbaru — ISO 15189:2022

| Entri | Bahasa | Status | Blok | H2 | H3 |
|---|---|---|---:|---:|---:|
| `38 · Layanan Fasilitasi Akreditasi Laboratorium Medis SNI ISO 15189:2022 · layanan-akreditasi-laboratorium-medis-iso-15189.md` | id | published | 13 | 12 | 45 |
| `39 · ISO 15189:2022 Medical Laboratory Accreditation Facilitation · iso-15189-medical-laboratory-accreditation.md` | en | published | 12 | 11 | 41 |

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
| 1 | `1 · Penilaian Contractor Safety Management System (CSMS) · csms-contractor-safety-management-system.md` | id | published | 5 | 4 | 4 | 14 | 280 | 316 |
| 2 | `28 · Sertifikasi Sistem Manajemen Kecerdasan Artifisial ISO/IEC 42001 · sertifikasi-iso-iec-42001.md` | id | published | 11 | 10 | 10 | 34 | 987 | 1.030 |
| 3 | `29 · ISO/IEC 42001 Artificial Intelligence Management System Certification · iso-iec-42001-certification.md` | en | published | 11 | 10 | 10 | 34 | 1.022 | 1.066 |
| 4 | `26 · Sertifikasi Sistem Manajemen Informasi Privasi ISO/IEC 27701 · sertifikasi-iso-iec-27701.md` | id | published | 12 | 11 | 11 | 38 | 1.142 | 1.190 |
| 5 | `27 · ISO/IEC 27701 Privacy Information Management System Certification · iso-iec-27701-certification.md` | en | published | 12 | 11 | 11 | 38 | 1.200 | 1.248 |
| 6 | `24 · Sertifikasi Sistem Manajemen Layanan TI ISO/IEC 20000-1 · sertifikasi-iso-iec-20000-1.md` | id | published | 13 | 12 | 12 | 44 | 1.561 | 1.611 |
| 7 | `25 · ISO/IEC 20000-1 IT Service Management System Certification · iso-iec-20000-1-certification.md` | en | published | 13 | 12 | 12 | 44 | 1.639 | 1.701 |
| 8 | `30 · Sertifikasi Sistem Manajemen Mutu Otomotif IATF 16949 · sertifikasi-iatf-16949.md` | id | published | 12 | 11 | 11 | 46 | 1.657 | 1.700 |
| 9 | `31 · IATF 16949 Automotive Quality Management System Certification · iatf-16949-certification.md` | en | published | 12 | 11 | 11 | 46 | 1.701 | 1.745 |
| 10 | `20 · Sertifikasi Sistem Manajemen Kelangsungan Bisnis ISO 22301:2019 · sertifikasi-iso-22301.md` | id | published | 17 | 16 | 16 | 56 | 1.925 | 1.975 |
| 11 | `18 · Sertifikasi Sistem Manajemen Anti-Penyuapan ISO 37001:2025 · sertifikasi-iso-37001.md` | id | published | 17 | 16 | 16 | 55 | 1.932 | 1.978 |
| 12 | `16 · Penilaian Penerapan Sistem Manajemen K3 (SMK3) berdasarkan PP 50 Tahun 2012 · penilaian-smk3-pp-50-2012.md` | id | published | 15 | 14 | 14 | 55 | 1.959 | 2.012 |
| 13 | `21 · ISO 22301:2019 Business Continuity Management System Certification · iso-22301-certification.md` | en | published | 17 | 16 | 16 | 56 | 1.986 | 2.035 |
| 14 | `19 · ISO 37001:2025 Anti-Bribery Management System Certification · iso-37001-certification.md` | en | published | 17 | 16 | 16 | 55 | 1.997 | 2.045 |
| 15 | `17 · SMK3 Implementation Assessment under Government Regulation No. 50 of 2012 · smk3-implementation-assessment.md` | en | published | 15 | 14 | 14 | 55 | 2.157 | 2.214 |
| 16 | `22 · Sertifikasi Sistem Manajemen Mutu Alat Kesehatan ISO 13485 · sertifikasi-iso-13485.md` | id | published | 17 | 16 | 16 | 58 | 2.297 | 2.355 |
| 17 | `14 · Sertifikasi Sistem Manajemen Keamanan Pangan ISO 22000 · sertifikasi-iso-22000.md` | id | published | 17 | 16 | 16 | 55 | 2.337 | 2.388 |
| 18 | `23 · ISO 13485 Medical Device Quality Management System Certification · iso-13485-certification.md` | en | published | 17 | 16 | 16 | 58 | 2.390 | 2.450 |
| 19 | `15 · ISO 22000 Food Safety Management System Certification · iso-22000-certification.md` | en | published | 17 | 16 | 16 | 55 | 2.443 | 2.495 |
| 20 | `8 · Sertifikasi Sistem Manajemen Energi ISO 50001 · sertifikasi-iso-50001.md` | id | published | 18 | 17 | 17 | 63 | 2.751 | 2.779 |
| 21 | `7 · Sertifikasi Sistem Manajemen Keamanan Informasi ISO/IEC 27001 · sertifikasi-iso-iec-27001.md` | id | published | 17 | 16 | 16 | 68 | 2.865 | 2.899 |
| 22 | `11 · ISO 50001 Energy Management System Certification · iso-50001-certification.md` | en | published | 18 | 17 | 17 | 63 | 2.878 | 2.904 |
| 23 | `12 · ISO/IEC 27001 Information Security Management System Certification · iso-iec-27001-certification.md` | en | published | 17 | 16 | 16 | 68 | 2.882 | 2.916 |
| 24 | `5 · Sertifikasi Sistem Manajemen Keamanan Pangan FSSC 22000 · sertifikasi-fssc-22000.md` | id | published | 20 | 19 | 19 | 75 | 2.926 | 2.966 |
| 25 | `6 · Sertifikasi Sistem Manajemen Kesehatan dan Keselamatan Kerja ISO 45001 · sertifikasi-iso-45001.md` | id | published | 21 | 20 | 20 | 77 | 2.928 | 2.965 |
| 26 | `13 · FSSC 22000 Food Safety Management System Certification · fssc-22000-certification.md` | en | published | 20 | 19 | 19 | 75 | 3.009 | 3.049 |
| 27 | `10 · ISO 45001 Occupational Health and Safety Management System Certification · iso-45001-certification.md` | en | published | 21 | 20 | 20 | 77 | 3.114 | 3.152 |
| 28 | `2 · Sertifikasi Sistem Manajemen Mutu ISO 9001:2026 · sertifikasi-iso-9001-2026.md` | id | published | 17 | 16 | 16 | 66 | 3.361 | 3.396 |
| 29 | `9 · ISO 9001:2026 Quality Management System Certification · iso-9001-2026-certification.md` | en | published | 17 | 16 | 16 | 66 | 3.658 | 3.698 |
| 30 | `4 · ISO 14001:2026 Environmental Management System Certification · iso-14001-2026-certification.md` | en | published | 20 | 19 | 19 | 74 | 4.057 | 4.092 |
| 31 | `3 · Sertifikasi Sistem Manajemen Lingkungan ISO 14001:2026 · sertifikasi-iso-14001-2026.md` | id | published | 20 | 19 | 19 | 85 | 4.178 | 4.208 |

## Sumber data

- `src/content/services/*.md`
- `src/content.config.ts` untuk tipe blok yang didukung
- `src/lib/content-validation.ts` untuk aturan turunan H1/H2/H3
- `docs/service-taxonomy-design.md` dan `src/data/certification-schemes.ts` untuk daftar skema kandidat
- `docs/sub-menu-certification.md` untuk daftar submenu sertifikasi
- `docs/service-catalog.md` untuk layanan CSMS yang direncanakan
- Hasil build di `dist/services/` tidak dipakai sebagai dasar tabel ini, karena tabel mengukur isi frontmatter sumber


## Tambahan terbaru — ISO/IEC 17025:2017

| Entri | Bahasa | Status | Blok | H2 | H3 |
|---|---|---|---:|---:|---:|
| `40 · Layanan Fasilitasi Akreditasi Laboratorium Pengujian dan Kalibrasi SNI ISO/IEC 17025:2017 · layanan-akreditasi-laboratorium-sni-iso-iec-17025.md` | id | published | 13 | 12 | 45 |
| `41 · SNI ISO/IEC 17025:2017 Testing and Calibration Laboratory Accreditation Facilitation · sni-iso-iec-17025-laboratory-accreditation.md` | en | published | 13 | 12 | 45 |

Kedua halaman menjelaskan akreditasi kompetensi laboratorium, batas ruang lingkup, persyaratan teknis dan tata kelola, ketertelusuran metrologi, pengendalian validitas hasil, serta gambaran umum pengajuan melalui KAN. KAN tetap menjadi pihak yang menilai dan memutus akreditasi; PT. Inti Prima Sertifikasi dibatasi pada informasi layanan dan fasilitasi administratif sesuai peran serta perjanjian yang berlaku.

## Tambahan terbaru — CSMS (bahasa Inggris)

| Entri | Bahasa | Status | Blok | H2 | H3 |
|---|---|---|---:|---:|---:|
| `90 · Contractor Safety Management System (CSMS) Readiness Assessment · csms-contractor-safety-management-system-en.md` | en | published | 5 | 4 | 14 |

Halaman ini adalah pasangan bahasa Inggris dari entri CSMS bahasa Indonesia. Keduanya menjelaskan ruang lingkup penilaian kesiapan kontraktor, area peninjauan, tahapan penilaian, dan referensi resmi dengan batas yang sama: penilaian dilakukan oleh pihak yang berwenang, bukan sebagai kegiatan implementasi sistem manajemen.
