# Plan: Redesign Beranda TNV Certification — Full-Width Band Architecture, Hero Text Slide, 5-Service Showcase & Parallax

**Tanggal:** 2026-12-17  
**Revisi:** v2 (menindaklanjuti seluruh temuan review di `docs/superpowers/reviews/2026-12-17-homepage-fullwidth-parallax-redesign-review.md`)  
**Status:** `implemented` (seluruh fase implementasi, rename `tnv-certification-assessment-roadmap.webp`, alt topik TNV Certification, build, audit, dan suite uji dijalankan; Playwright dilewati sesuai instruksi pengguna)  
**Target Rute:** `/` (Bahasa Indonesia), `/en/` (English), dan Footer global (`SiteFooter.astro` / `src/site.ts`)  
**Referensi Wajib:** `AGENTS.md`, `docs/design-system.md`, `docs/content-editorial-standards.md`, `docs/agent-operational-memory.md`

---

## 1. Tujuan, Konteks, & Diagnosis Kondisi Kode Aktif

### Kondisi kode aktual saat ini (terverifikasi pada 2026-12-17)
- `src/layouts/Layout.astro` saat ini selalu merender `<Container variant="landing" class="py-8 sm:py-10 lg:py-12"><slot /></Container>` setelah `<slot name="fullBleed" />`. Karena `src/pages/index.astro` dan `src/pages/en/index.astro` masih merender section beranda melalui default `<slot />`, semua section setelah hero terkurung di dalam kontainer sempit dengan margin putih kiri-kanan.
- `src/components/page/PageHero.astro` masih meneruskan `headingLevel={isHomepage ? 2 : 1}` sementara `src/pages/index.astro` masih mengirim `brandTitle` dan `brandDescription`, sehingga beranda masih merender hero statis dengan dua heading terpisah tanpa text slider.
- `src/site.ts` masih menggunakan `siteSettings.ui.footerDescription.id` lama (`"PT. Inti Prima Sertifikasi melayani jasa sertifikasi ISO dan penilaian kesesuaian sistem manajemen."`).
- Slider 5 layanan (`HomeRandomServicesSlider.astro`), blok `listing` dengan `source: "services"` di beranda, serta engine parallax belum dibuat.
- Alt text `tnv-assessment-roadmap.webp` dan `tnv-certification-insights.webp` di `0020-halaman-home.md` / `0035-halaman-home-en.md` masih mengandung klaim identitas organisasi (`"Tim TNV Certification..."`) yang tidak dapat dipastikan hanya dari visual gambar.

### Arahan Pengguna & Kriteria Keberhasilan
1. **Pita warna full-width berbeda tiap section:** Setiap section beranda membentang penuh selebar layar (`w-full`) melalui satu kontrak slot layout yang eksplisit — bukan kotak rounded mengambang di dalam margin putih.
2. **Hero text slide penguatan "TNV Certification":** Tepat satu `<h1>` (`TNV Certification`) langsung diikuti paragraf intro wajib (`TNV Certification adalah ...` / `TNV Certification is ...`), ditambah 4 slide `<h2>` berskala identik yang merujuk hanya pada cakupan layanan yang benar-benar terbit di koleksi `services`.
3. **Slider 5 layanan pada beranda:** Menampilkan 5 layanan perwakilan dari 20 layanan terpublikasi (`getPublishedServices(lang)`), menggunakan pengelompokan kanonis (`src/lib/service-groups.ts`) sebagai urutan default SSG/no-JS, dan pengacakan 5 layanan terkendali (1 layanan acak per kelompok kanonis atau acak dari pool terpublikasi) tanpa mengganggu pembaca maupun fokus keyboard.
4. **Pemindahan pernyataan institusional ke footer (SSOT):** `"PT. Inti Prima Sertifikasi melayani jasa TNV Certification secara profesional dan kredibel."` (ID) dan padanan EN dipindahkan ke `siteSettings.ui.footerDescription` di `src/site.ts`, sementara override per-halaman detail (`serviceDescription` / `trainingDescription`) tetap berfungsi sesuai kontrak.
5. **Efek parallax ditambahkan paling akhir:** Diimplementasikan hanya setelah seluruh layout full-width tanpa motion terbukti stabil, dengan pengujian eksplisit untuk `prefers-reduced-motion: reduce`, viewport mobile, zero horizontal overflow, multi-gambar, dan zero konflik transform/hover.
6. **Disiplin desain korporat:** Tanpa glassmorphism, tanpa mesh gradient dekoratif, tanpa blur/glow dekoratif, tanpa Neubrutalism — pembeda visual bertumpu pada full-width color bands dari token TNV (`src/styles/global.css`), tipografi, garis batas, dan ruang kosong.

---

## 2. Kontrak Arsitektur Inti (Wajib Dikunci di Fase Awal)

### 2.1 Kontrak Slot Full-Width (`src/layouts/Layout.astro`)
Tidak mengandalkan beberapa sibling dengan nama slot `fullBleed` yang sama. `Layout.astro` menetapkan dua kontrak slot bernama yang eksplisit dan tidak ambigu:

```astro
<main id="main-content" class="flex w-full flex-1 flex-col">
  <slot name="beforeHero" />
  <slot name="fullBleed" />
  <slot name="fullBleedSections" />
  {Astro.slots.has("default") && (
    <Container variant="landing" class="py-8 sm:py-10 lg:py-12">
      <slot />
    </Container>
  )}
</main>
```

- **Manfaat & Keamanan Kontrak:**
  - Seluruh route dan layout turunan eksisting (`WidePageLayout`, `ServiceLayout`, `TrainingLayout`, `ArticleLayout`, `[slug].astro`) tetap memakai default `<slot />` sehingga berperilaku 100% identik (`Astro.slots.has("default") === true`).
  - `src/pages/index.astro` tetap merender `<PageHero slot="fullBleed" ... />` sehingga kontrak `tests/homepage-hero-full-bleed.test.mjs` tetap utuh.
  - Seluruh pita section beranda ditempatkan dalam satu `<div slot="fullBleedSections" class="w-full">...</div>` tanpa default slot, sehingga tidak ada `<Container>` kosong maupun margin putih yang membatasi lebar pita.
  - Setiap komponen pita beranda bertanggung jawab membungkus konten internalnya dengan `mx-auto max-w-[var(--content-wide)] px-[var(--page-gutter)]`.

### 2.2 Kontrak Heading Hero Beranda (Terbukti pada Rendered HTML)
Aturan keras untuk `/` dan `/en/`:
1. **Tepat satu `<h1>`** di seluruh halaman.
2. **`<h1>` berisi persis `TNV Certification`** (Slide 1 primary).
3. **Paragraf intro wajib** (`TNV Certification adalah ...` / `TNV Certification is ...`) berada tepat sebagai elemen `<p>` pertama setelah `<h1>`.
4. **Slide 2–5 menggunakan `<h2>`** dengan skala tipografi identik dengan `<h1>` (`heroSlideHeadingClass`).
5. **Tidak ada `<h1>` kedua dari `brandTitle`:**
   - `PageHero.astro` menghitung `const hasSlides = Boolean(block.slides && block.slides.length > 0);` dan meneruskan `headingLevel={isHomepage && !hasSlides ? 2 : 1}` serta tidak meneruskan `brandTitle` / `brandDescription` ketika `hasSlides` aktif.
   - `MainMenuHero.astro` menambahkan pengaman eksplisit `{isHome && brandTitle && !hasSlides && (...)}` agar `<h1>` ganda secara struktural mustahil terjadi.
6. **Pembuktian:** Diuji langsung pada hasil HTML render (`dist/index.html` dan `dist/en/index.html`) — menghitung jumlah `<h1\b`, memeriksa teks `<h1>`, memeriksa paragraf intro tepat setelah `<h1>`, dan memastikan slide berikutnya adalah `<h2>`.

---

## 3. Peta 7 Pita Full-Width Beranda (100% Token TNV, Tanpa Dekorasi Blur/Glass/Mesh)

| Urutan | Pita / Section | Permukaan Full-Width | Komposisi & Peran | Gambar / Media |
|---|---|---|---|---|
| **Band 1** | **Hero Beranda (`MainMenuHero`)** | Foto penuh + scrim linear bersih (`from-white/95 via-white/82 to-transparent`) + marquee `bg-brand-deepblue` (`#065596`) | Tahap awal: hero statis 1 `<h1>` + intro yang bersih; lalu ditingkatkan menjadi 5-slide text slider merah/deepblue TNV + CTA WhatsApp & Jelajahi Layanan | `/images/tnv-certification-01.webp` (ID) / `-02.webp` (EN) (`data-page-image`, `loading="eager"`, `fetchpriority="high"`) |
| **Band 2** | **Jelajahi Situs (`HomeLinkGrid`)** | `bg-page` (`#FFFFFF`) | Pita full-width putih dengan Bento Grid asimetris 4 kartu (`7+5`, `5+7`), border tegas, garis aksen atas 4px, tanpa efek glass/blur | Penomoran editorial `01–04` |
| **Band 3** | **Layanan Sertifikasi Pilihan (`HomeRandomServicesSlider`)** | `bg-block-blue` (`#EDF6FD`) dengan `border-y border-block-blue-line` | Pita full-width biru lembut menampilkan 5 layanan terpublikasi dalam format slider 2 kolom + 5 tab/indikator | Thumbnail `featuredImage` milik layanan terkait (**tanpa** `data-page-image`) |
| **Band 4** | **Proses Sertifikasi (`HomeShowcaseSection` — `proses-sertifikasi`)** | `bg-brand-navy` (`#043259`) dengan `border-t-4 border-brand-red` | Pita full-width gelap: visual `16:9` di kiri, 4 langkah bernomor badge merah TNV (`01–04`, teks putih >= 4.65:1) di kanan | `/images/home/tnv-certification-assessment-roadmap.webp` (**tanpa** `data-page-image`) |
| **Band 5** | **Untuk Organisasi & Tim (`HomeShowcaseSection` — `nilai-sertifikasi`)** | `bg-block-cream` (`#FBF7EB`) dengan `border-y border-block-cream-line` | Pita full-width krem hangat: 2 kartu peran kontras di kiri, visual `16:9` berbingkai tegas di kanan | `/images/home/tnv-certification-insights.webp` (**tanpa** `data-page-image`) |
| **Band 6** | **Artikel Terbaru (`HomeListingSection`)** | `bg-surface-muted` (`#F5F7FA`) dengan `border-t border-border` | Pita full-width abu sejuk menampilkan 3 artikel terbaru (global rank 1–3 sesuai `AGENTS.md`) | `featuredImage` artikel via `ArticleCard.astro` |
| **Band 7** | **Footer Institusional (`SiteFooter`)** | `bg-ink` (`#111111`) dengan `border-t-2 border-brand-red` | Memuat pernyataan resmi dari `siteSettings.ui.footerDescription` (SSOT `src/site.ts`) | — |

> **Pembersihan Dekorasi:** Dua `<div>` blur dekoratif (`blur-3xl`) pada `MainMenuHero.astro` (baris 56–57) tidak diperluas dan dihapus untuk `isHome` agar sesuai `docs/design-system.md` §1 & §6 ("No decorative blobs, blur glows, or unrelated color shapes").

---

## 4. Spesifikasi Editorial, Konten, & Komponen

### 4.1 Copy Hero Terverifikasi Terhadap 20 Layanan Terbit
Seluruh klaim skema di bawah telah dicocokkan langsung dengan 20 entri `draft: false` di `src/content/services/` dan 5 kelompok kanonis di `src/lib/service-groups.ts` (termasuk membedakan secara akurat **sertifikasi sistem manajemen**, **penilaian SMK3 & CSMS**, serta **fasilitasi akreditasi laboratorium** SNI ISO/IEC 17025 & SNI ISO 15189).

#### Bahasa Indonesia (`src/content/pages/0020-halaman-home.md`)
1. **Slide 1 (`<h1>` — Wajib sama dengan `title` & `intro`):**
   - Eyebrow: `TNV Certification • Sertifikasi & Penilaian`
   - Title (`<h1>`): `TNV Certification`
   - Description: `TNV Certification adalah penyedia layanan sertifikasi dan penilaian kesesuaian sistem manajemen dengan informasi yang jelas dan proses yang kredibel.`
2. **Slide 2 (`<h2>` — Kelompok Sistem Manajemen Inti & Tata Kelola):**
   - Eyebrow: `Sistem Manajemen Inti & Tata Kelola`
   - Title (`<h2>`): `Sertifikasi Mutu, Tata Kelola & Energi`
   - Description: `Mencakup layanan sertifikasi ISO 9001:2026, ISO 37001:2025, ISO 22301:2019, ISO 50001, dan SA8000:2026 untuk sistem manajemen yang terukur.`
3. **Slide 3 (`<h2>` — Kelompok K3, Lingkungan & Kontraktor):**
   - Eyebrow: `K3, Lingkungan & Keselamatan Kontraktor`
   - Title (`<h2>`): `Sertifikasi K3, Lingkungan & Penilaian CSMS`
   - Description: `Mendukung kebutuhan sertifikasi ISO 45001, ISO 14001:2026, penilaian penerapan SMK3 PP 50 Tahun 2012, serta penilaian kesiapan CSMS.`
4. **Slide 4 (`<h2>` — Kelompok TI/AI, Pangan, Industri Khusus & Laboratorium):**
   - Eyebrow: `TI, Pangan, Sektor Khusus & Laboratorium`
   - Title (`<h2>`): `Skema Keamanan Informasi, Pangan & Sektor Khusus`
   - Description: `Tersedia informasi layanan untuk ISO/IEC 27001, 27701, 20000-1, 42001, ISO 22000, FSSC 22000, IATF 16949, ISO 13485, AS9100, serta fasilitasi akreditasi laboratorium ISO/IEC 17025 dan ISO 15189.`
5. **Slide 5 (`<h2>` — Pelatihan Auditor Internal & Jadwal):**
   - Eyebrow: `Pelatihan & Jadwal Kegiatan`
   - Title (`<h2>`): `Pelatihan Auditor Internal Terstruktur`
   - Description: `Lengkapi pemahaman tim melalui 14 program pelatihan auditor internal sistem manajemen beserta agenda jadwal pelaksanaan yang diperbarui terpisah.`

#### English (`src/content/pages/0035-halaman-home-en.md`)
1. **Slide 1 (`<h1>` — Matches `title` & `intro`):**
   - Eyebrow: `TNV Certification • Conformity Assessment`
   - Title (`<h1>`): `TNV Certification`
   - Description: `TNV Certification is a certification and management-system conformity assessment provider offering clear information and credible processes.`
2. **Slide 2 (`<h2>`):**
   - Eyebrow: `Core Management Systems & Governance`
   - Title (`<h2>`): `Quality, Governance & Energy Certification`
   - Description: `Covers published certification services for ISO 9001:2026, ISO 37001:2025, ISO 22301:2019, ISO 50001, and SA8000:2026 aligned with organizational scope.`
3. **Slide 3 (`<h2>`):**
   - Eyebrow: `OHS, Environment & Contractor Safety`
   - Title (`<h2>`): `OHS, Environmental & CSMS Assessment`
   - Description: `Provides clear scope and audit information for ISO 45001, ISO 14001:2026, SMK3 PP 50/2012 implementation assessment, and CSMS readiness assessment.`
4. **Slide 4 (`<h2>`):**
   - Eyebrow: `IT, Food Safety, Specialized Sectors & Laboratories`
   - Title (`<h2>`): `Information Security, Food & Specialized Schemes`
   - Description: `Covers ISO/IEC 27001, 27701, 20000-1, 42001, ISO 22000, FSSC 22000, IATF 16949, ISO 13485, AS9100, plus laboratory accreditation facilitation for ISO/IEC 17025 and ISO 15189.`
5. **Slide 5 (`<h2>`):**
   - Eyebrow: `Training & Published Schedules`
   - Title (`<h2>`): `Structured Internal Auditor Training`
   - Description: `Build personnel readiness through internal auditor training programs paired with separately maintained schedules and clear participation details.`

> **Audit Kebijakan Konten:** Nol kata `konsult`/`consult`, nol klaim menjadi badan akreditasi (memakai istilah akurat *"fasilitasi akreditasi"* / *"accreditation facilitation"*), dan 100% skema yang disebut memiliki halaman terbit di `src/content/services/`.

### 4.2 Alt Text Berbasis Topik "TNV Certification" (`tnv-certification-*.webp`)
Sesuai arahan editorial pengguna, `alt` image pada beranda menjelaskan topik halaman (**TNV Certification**) dalam konteks masing-masing section:
- `tnv-certification-assessment-roadmap.webp`:
  - **ID:** `"TNV Certification adalah lembaga sertifikasi pihak ketiga dengan tahapan penilaian kesesuaian yang terstruktur mulai dari ruang lingkup hingga keputusan sertifikasi."`
  - **EN:** `"TNV Certification is a third-party certification body with structured conformity assessment stages from scope definition to certification decision."`
- `tnv-certification-insights.webp`:
  - **ID:** `"TNV Certification mendukung kesiapan pimpinan dan penanggung jawab sistem manajemen melalui informasi standar ISO, audit, dan pelatihan yang kredibel."`
  - **EN:** `"TNV Certification supports organization leaders and management-system personnel through credible ISO standard, audit, and training information."`

### 4.3 Slider 5 Layanan (`HomeRandomServicesSlider.astro`) — Terstruktur & Acak Terkendali
Untuk menyelaraskan permintaan eksplisit pengguna (*"tampilkan slide layanan secara random misal 5 layanan"*) dengan standar industri lembaga sertifikasi (kelompok layanan terstruktur ala LRQA/TÜV Rheinland) serta guardrail aksesibilitas review:

- **Frontmatter SSOT:** Menambahkan blok `type: listing`, `source: "services"` (`id: layanan-pilihan` / `id: featured-services-en`) di `0020-halaman-home.md` dan `0035-halaman-home-en.md` untuk menyimpan `eyebrow`, `title`, `description`, `actionLabel`, dan `actionHref`.
- **Urutan Default SSG/No-JS (Bermakna Tanpa JS):** Mengambil 1 layanan perwakilan prioritas dari masing-masing **5 kelompok kanonis** di `src/lib/service-groups.ts` (`ISO 9001:2026`, `ISO 45001`, `ISO/IEC 27001`, `FSSC 22000`, `SNI ISO/IEC 17025:2017`) sehingga crawler dan pengguna tanpa JS langsung mendapatkan ringkasan seimbang seluruh 5 kelompok layanan.
- **Pengacakan Terkendali (Stratified Random 5 dari 20 Layanan):**
  - Saat halaman dimuat (sekali sebelum interaksi pengguna), skrip memilih **1 layanan acak dari tiap 5 kelompok kanonis** (menghasilkan 5 layanan acak yang selalu beragam lintas sektor, bukan 5 layanan sejenis!).
  - **Tidak pernah mengganti layanan saat pengguna sedang membaca** (tidak ada re-shuffle otomatis; auto-slide dinonaktifkan saat pointer/fokus berada di dalam region slider atau saat `prefers-reduced-motion: reduce`).
  - Tombol eksplisit `"Acak 5 layanan lain"` / `"Shuffle 5 services"` memungkinkan pengguna mengacak ulang secara sadar; **fokus keyboard dipertahankan** pada tombol yang diklik (`aria-live="polite"` hanya mengumumkan pergantian ringkas ke screen reader).
- **URL Kanonis & Payload JSON Minimal:**
  - Setiap URL layanan dibentuk melalui `servicePath({ lang: entry.data.lang, slug: entry.data.slug })` dari `src/lib/service-routing.ts`.
  - Payload JSON di `<script type="application/json" data-random-services-pool>` dibatasi hanya field publik yang dipakai UI: `{ groupId, groupTitle, title, description, href, image, imageAlt }` (tanpa metadata internal/draft).
- **Kepatuhan Audit Gambar:** Tag `<img>` di dalam slider **tidak** memakai `data-page-image`.

> **Opsi Keputusan untuk Pengguna:** Jika Anda lebih memilih 5 layanan prioritas tetap (tanpa pengacakan saat reload, hanya tombol filter/kelompok), slider dapat langsung dikonfigurasi ke mode statis-prioritas tanpa mengubah tata letak. Secara default rencana ini menerapkan **stratified random (1 layanan acak per kelompok kanonis)** agar tetap memenuhi permintaan "5 layanan random" sekaligus menjaga representasi 5 kelompok layanan.

### 4.4 Footer SSOT (`src/site.ts` & `src/components/SiteFooter.astro`)
- Perbarui `siteSettings.ui.footerDescription` di `src/site.ts`:
  - `id`: `"PT. Inti Prima Sertifikasi melayani jasa TNV Certification secara profesional dan kredibel."`
  - `en`: `"PT. Inti Prima Sertifikasi provides professional and credible TNV Certification services."`
- Periksa seluruh pemanggil `footerDescription` (`src/pages/services/[slug].astro`, `src/pages/trainings/[slug].astro`, `src/pages/articles/[slug].astro`, beserta varian `/en/`):
  - Halaman utama (`/`, `/en/`, `/services/`, `/csms/`, `/trainings/`, `/schedules/`, `/articles/`, `/about-us/`) otomatis memakai `siteSettings.ui.footerDescription[ui]` dari SSOT.
  - Halaman detail service/training/article tetap memakai template SSOT `siteSettings.footer.serviceDescription` / `trainingDescription` — tidak ada copy hardcoded di komponen mana pun.
- Perbarui `tests/page-footer-description.test.mjs` agar menguji nilai baru di `src/site.ts`.

### 4.5 Parallax Engine (Diimplementasikan Paling Akhir — Fase 5)
- Hanya ditambahkan setelah seluruh layout full-width tanpa motion lolos build, audit, dan uji visual!
- Mekanisme: `IntersectionObserver` + `requestAnimationFrame` + CSS variable `--parallax-y` (clamped `[-36px, 36px]`), `transform: translate3d(0, var(--parallax-y, 0px), 0) scale(1.08)` di dalam container `overflow-hidden`.
- **Aturan Anti-Konflik:**
  - Atribut `data-parallax` hanya dipasang pada `<img>` murni yang tidak memiliki transisi/hover `transform` lain.
  - Nonaktif total pada `@media (prefers-reduced-motion: reduce)` dan `@media (max-width: 767px)` via CSS sekaligus pengecekan JS (`matchMedia`).
  - Matriks uji wajib: reduced-motion aktif, mobile 375px, desktop 1440px, horizontal overflow = 0, dan konsistensi pada halaman dengan >1 gambar parallax.

---

## 5. Inventaris File & Status Implementasi

| File | Aksi | Ringkasan Perubahan | Status |
|---|---|---|---|
| `src/layouts/Layout.astro` | Ubah | Tambah `<slot name="fullBleedSections" />`, kondisikan `<Container>` default slot, dan (di Fase 5) skrip parallax | `done` |
| `src/site.ts` | Ubah | Perbarui `footerDescription` ID/EN + label UI slider layanan terlokalisasi | `done` |
| `src/components/SiteFooter.astro` | Ubah | Penguatan tipografi & garis aksen merah pada kolom identitas footer (baca dari SSOT) | `done` |
| `src/components/page/PageHero.astro` | Ubah | Kontrak `headingLevel={isHomepage && !hasSlides ? 2 : 1}` dan nonaktifkan `brandTitle` saat `hasSlides` | `done` |
| `src/components/MainMenuHero.astro` | Ubah | Pengaman `!hasSlides` pada `brandTitle`, hapus dekorasi `blur-3xl` pada `isHome`, dukungan `data-parallax` di Fase 5 | `done` |
| `src/content/pages/0020-halaman-home.md` | Ubah | Hero 5-slide TNV Certification, blok `listing` `source: services`, alt text topik, `updatedDate` unik | `done` |
| `src/content/pages/0035-halaman-home-en.md` | Ubah | Hero 5-slide EN TNV Certification, blok `listing` `source: services`, alt text topik, `updatedDate` unik | `done` |
| `src/components/home/HomeLinkGrid.astro` | Ubah | Ubah menjadi pita full-width `bg-page` dengan inner container `--content-wide` | `done` |
| `src/components/home/HomeRandomServicesSlider.astro` | Baru | Pita full-width `bg-block-blue` untuk 5 layanan (SSG 5-grup + stratified random terkendali) | `done` |
| `src/components/home/HomeShowcaseSection.astro` | Ubah | Pita full-width `bg-brand-navy` & `bg-block-cream` dengan inner container `--content-wide` + parallax di Fase 5 | `done` |
| `src/components/home/HomeListingSection.astro` | Ubah | Prop opsional `fullBleedSurface` untuk pita full-width `bg-surface-muted` di beranda | `done` |
| `src/pages/index.astro` & `src/pages/en/index.astro` | Ubah | Gunakan `slot="fullBleedSections"`, panggil `getPublishedServices(lang)`, hubungkan semua 6 pita beranda | `done` |
| `src/styles/global.css` | Ubah | Utilitas CSS `[data-parallax]` dengan guard `prefers-reduced-motion` dan mobile (Fase 5) | `done` |
| `tests/page-footer-description.test.mjs` | Ubah | Perbarui ekspektasi `siteSettings.ui.footerDescription.id` | `done` |
| `tests/homepage-redesign.test.mjs` | Ubah | Tambah uji **rendered HTML** (`dist/index.html` & `dist/en/index.html`) untuk kontrak H1/intro/H2, full-width, layanan, & footer | `done` |

---

## 6. Urutan Eksekusi Bertahap (Mengikuti Rekomendasi Review)

### Fase 1 — Kontrak Full-Width, Heading Hierarchy & Footer SSOT
1. Terapkan `<slot name="fullBleedSections" />` dan guard `Astro.slots.has("default")` di `src/layouts/Layout.astro`.
2. Terapkan kontrak heading tunggal di `PageHero.astro` dan `MainMenuHero.astro` (serta bersihkan dekorasi `blur-3xl` pada hero beranda).
3. Pindahkan kalimat institusional ke `siteSettings.ui.footerDescription` di `src/site.ts`, rapikan `SiteFooter.astro`, dan sesuaikan `tests/page-footer-description.test.mjs`.
- **Gate:** `npm run check && npm run lint`.

### Fase 2 — Hero Beranda Statis yang Bersih, Lalu Upgrade ke 5-Slide Text Slider
1. Verifikasi hero beranda dengan tepat 1 `<h1>` (`TNV Certification`) + paragraf intro wajib langsung di bawahnya, tanpa `brandTitle` ganda.
2. Tambahkan 4 slide `<h2>` terverifikasi terhadap 20 layanan terbit di `0020-halaman-home.md` & `0035-halaman-home-en.md`, dan perbarui alt text netral untuk kedua visual `tnv-*.webp`.
- **Gate:** `npm run check && npm run lint`.

### Fase 3 — Pita Full-Width Bento, Proses, Peran & Artikel + Slider 5 Layanan
1. Refaktor `HomeLinkGrid.astro` (`bg-page`), `HomeShowcaseSection.astro` (`bg-brand-navy` & `bg-block-cream`), dan `HomeListingSection.astro` (`bg-surface-muted`) menjadi pita full-width sejati dengan konten di dalam `--content-wide`.
2. Bangun `HomeRandomServicesSlider.astro` (`bg-block-blue`) dengan data `getPublishedServices(lang)`, `servicePath({ lang, slug })`, default SSG 5 kelompok kanonis, dan stratified random terkendali + preservasi fokus keyboard.
3. Hubungkan seluruh pita ke `src/pages/index.astro` dan `src/pages/en/index.astro` melalui `slot="fullBleedSections"`.
- **Gate:** `npm run check && npm run lint`.

### Fase 4 — Build Tanpa Parallax & Validasi Layout Statis
1. Bangun seluruh situs (`astro build` + semua audit) sebelum parallax ditambahkan.
2. Pastikan tata letak full-width, kontras, heading hierarchy, SEO build audit, dan interaksi slider layanan 100% stabil tanpa motion.

### Fase 5 — Implementasi Efek Parallax (Paling Akhir)
1. Tambahkan aturan CSS `[data-parallax]` (dengan guard `prefers-reduced-motion` dan `max-width: 767px`) di `src/styles/global.css`.
2. Tambahkan engine `IntersectionObserver` + `requestAnimationFrame` clamping di `src/layouts/Layout.astro`.
3. Pasang `data-parallax` secara terkendali pada gambar hero (`0.16`) dan dua visual showcase `tnv-*.webp` (`0.12`) tanpa bentrok dengan transform/hover lain.

### Fase 6 — Gerbang Validasi Lengkap (Source, Build, Audit & Browser Nyata)
Seluruh perintah berikut wajib dijalankan segar setelah edit terakhir, dengan hasil & angka aktual dicatat apa adanya:
1. `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/astro-config npm run check`
2. `npm run lint`
3. Build penuh (karena `pnpm` tidak tersedia di PATH lingkungan ini, jalankan urutan ekuivalen `prebuild` + `build` + `postbuild`):  
   `node scripts/convert-illustrations.mjs && node scripts/audit-content-dates.mjs && ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/astro-config npx astro build && node scripts/audit-heading-hierarchy.mjs`
4. `npm run audit:page-images`
5. `npm run audit:seo`
6. `npm run audit:blocks`
7. `npm test` (termasuk uji rendered HTML di `tests/homepage-redesign.test.mjs`)
8. **Uji Browser Nyata (Playwright MCP)** pada `http://tnvcertification.lan/` dan `http://tnvcertification.lan/en/` di 3 viewport (`1440×900`, `768×1024`, `375×812`):
   - Zero console errors & zero uncaught page errors.
   - Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Semua gambar termuat (`naturalWidth > 0`) termasuk 2 visual `tnv-*.webp` dan thumbnail layanan.
   - Verifikasi interaktif: klik/keyboard `Tab`/`Enter` pada Hero Text Slider (5 slide) dan Random Services Slider (Navigasi + Shuffle + fokus keyboard tidak hilang).
   - Verifikasi emulasi `prefers-reduced-motion: reduce` (parallax & auto-rotate nonaktif).
   - Verifikasi footer menampilkan kalimat resmi baru pada ID & EN.
   - Ambil screenshot penuh untuk peninjauan pengguna sebelum commit.
