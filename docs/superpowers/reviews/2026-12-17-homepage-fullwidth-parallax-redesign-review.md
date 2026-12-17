# Review: Redesign Beranda TNV Certification

**Dokumen yang direview:** `docs/superpowers/plans/2026-12-17-homepage-fullwidth-parallax-redesign.md`  
**Tanggal review:** 2026-12-17  
**Status:** Perlu revisi sebelum disetujui

## Ringkasan

Rencana memiliki arah yang benar dalam memperjelas homepage melalui layanan, proses sertifikasi, dan artikel. Namun, rencana belum konsisten dengan kondisi kode saat ini dan masih membawa beberapa risiko desain, editorial, aksesibilitas, serta validasi.

Rencana tidak direkomendasikan untuk langsung dieksekusi tanpa revisi berikut.

## Temuan prioritas tinggi

### 1. Status dokumen tidak konsisten

Dokumen menyebut dirinya “Draft siap persetujuan”, tetapi tabel inventaris memberi status `done` pada dokumen rencana. Status harus dipilih salah satu. Karena masih ada pekerjaan pending dan blocker teknis, status yang tepat adalah `draft` atau `needs-revision`.

### 2. Klaim full-width belum sesuai arsitektur aktif

`src/layouts/Layout.astro` masih merender `Container` setelah slot `fullBleed`. Sementara itu, route homepage masih merender konten utama melalui default slot. Akibatnya, section yang direncanakan sebagai pita edge-to-edge tetap berpotensi berada di dalam container landing.

Implementasi harus menentukan satu kontrak slot yang jelas:

- hero dan seluruh band homepage masuk ke `fullBleed`; atau
- layout menyediakan wrapper khusus homepage yang benar-benar full-width.

Jangan mengandalkan kumpulan sibling bernama `fullBleed` tanpa menguji perilaku Astro dan semua layout turunan.

### 3. Kontrak heading hero belum aman

Saat ini `PageHero.astro` masih meneruskan `headingLevel={isHomepage ? 2 : 1}`. Rencana baru mensyaratkan slide pertama menjadi H1, sementara `brandTitle` juga dapat menghasilkan H1 terpisah.

Sebelum menambahkan lima slide, tetapkan aturan eksplisit:

- tepat satu H1 pada homepage;
- H1 berisi `TNV Certification`;
- paragraf intro langsung mengikuti H1;
- slide berikutnya menggunakan H2;
- tidak ada H1 kedua dari `brandTitle`.

Aturan tersebut harus dibuktikan melalui rendered HTML, bukan hanya regex source.

### 4. Slider lima layanan acak belum ada

`HomeRandomServicesSlider.astro` belum tersedia, blok `listing` dengan `source: "services"` belum terhubung, dan route homepage belum mengambil `getPublishedServices(lang)`.

Selain status implementasi, keputusan “acak” perlu ditinjau ulang. Homepage lembaga sertifikasi sebaiknya memprioritaskan layanan berdasarkan kebutuhan atau pengelompokan yang jelas, bukan mengganti layanan setiap reload. Referensi industri seperti [LRQA Management Systems](https://www.lrqa.com/en/management-systems/) mengelompokkan layanan berdasarkan sektor, sedangkan [TÜV Rheinland Management System Certification](https://certification.tuv.com/gb-en/services/management-system-certification) menjelaskan proses dan cakupan sertifikasi secara terstruktur.

Jika randomizer tetap dipakai, pastikan:

- HTML awal tetap bermakna tanpa JavaScript;
- perubahan DOM tidak menghilangkan fokus keyboard;
- layanan tidak berubah saat pengguna sedang membaca;
- pool layanan menggunakan URL kanonis melalui `servicePath({ lang, slug })`;
- data JSON tidak memuat informasi yang tidak perlu;
- ada test interaksi browser, bukan hanya test source-level.

### 5. Parallax belum diimplementasikan

Rencana menjelaskan `IntersectionObserver`, `requestAnimationFrame`, clamping, dan reduced-motion, tetapi engine tersebut belum ada di `Layout.astro` maupun CSS.

Implementasi harus diuji terhadap:

- `prefers-reduced-motion: reduce`;
- viewport mobile;
- horizontal overflow;
- halaman yang memiliki lebih dari satu gambar;
- kombinasi dengan transform atau hover image yang sudah ada.

## Temuan desain dan editorial

### 6. Hindari glassmorphism dan dekorasi tanpa fungsi

Rencana menyebut “subtle glassmorphism/mesh”, padahal aturan desain proyek meminta menghindari glass effect, glow, dan dekorasi yang tidak membantu hierarki atau pemahaman. Full-width color bands sudah cukup sebagai pembeda visual; tidak perlu menambah mesh atau blur dekoratif.

### 7. Alt text tidak boleh mengidentifikasi subjek tanpa bukti

Alt seperti “Tim TNV Certification...” mengklaim identitas orang atau organisasi yang tidak dapat dipastikan dari gambar. Gunakan deskripsi visual yang netral, misalnya “Dua profesional meninjau peta jalan tahapan penilaian sistem manajemen.”

### 8. Copy hero perlu diverifikasi terhadap scope layanan

Klaim lintas industri, akreditasi laboratorium, dan daftar skema harus dibandingkan dengan data service yang benar-benar terbit dan ruang lingkup yang dapat dipublikasikan. Homepage tidak boleh memperluas cakupan hanya untuk memenuhi kebutuhan visual atau SEO.

### 9. Footer tetap harus mengikuti SSOT

Rencana menyebut pemindahan kalimat institusional ke `siteSettings.ui.footerDescription`, tetapi nilai baru belum diterapkan di `src/site.ts`. Semua varian bahasa dan override footer harus diperiksa agar tidak muncul dua sumber copy yang berbeda.

## Kualitas validasi

Test `tests/homepage-redesign.test.mjs` yang tersedia saat review berhasil dijalankan, tetapi test tersebut masih memeriksa keberadaan string, import, dan class tertentu. Test itu belum membuktikan perilaku visual atau interaktif.

Sebelum rencana dianggap selesai, tambahkan atau jalankan validasi berikut:

1. `npm run check`
2. `npm run lint`
3. `npm run build`
4. `npm run audit:page-images`
5. `npm run audit:seo`
6. audit heading hierarchy setelah build
7. test browser untuk ID dan EN pada 1440px, 768px, dan 375px
8. pemeriksaan console error, horizontal overflow, gambar gagal dimuat, fokus keyboard, dan reduced-motion

Jangan menyatakan “907+ test lulus” sebelum jumlah dan hasil aktual tercatat dari run terbaru.

## Rekomendasi keputusan

Revisi rencana dengan urutan berikut:

1. Tetapkan kontrak full-width dan heading hierarchy terlebih dahulu.
2. Implementasikan hero statis yang jelas sebelum menambahkan carousel.
3. Ganti layanan acak dengan kelompok layanan prioritas; gunakan randomizer hanya jika ada alasan bisnis yang jelas.
4. Implementasikan section proses dan peran dengan copy dari frontmatter.
5. Tambahkan visual sekunder hanya jika memperkuat pemahaman section.
6. Tambahkan parallax paling akhir, setelah layout tanpa motion stabil.
7. Jalankan validasi source, build, dan browser sebelum commit.

**Keputusan review: NEEDS REVISION.**
