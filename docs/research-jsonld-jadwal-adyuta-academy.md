# Riset: Pola JSON-LD di `../adyuta-academy` (konten yang relevan dengan repo ini)

Tanggal riset: 2026-12-19 (diverifikasi ulang terhadap `../adyuta-academy` commit `e605c86`)
Ruang lingkup: cara pembuatan/penyisipan JSON-LD pada proyek Astro `../adyuta-academy` untuk konten yang juga relevan dengan repo `tnvcertification` (jadwal, pelatihan, layanan, artikel, halaman/page, beranda, kontak).

## 1. Sumber yang diperiksa

- `../adyuta-academy/src/content.config.ts` (skema koleksi)
- `../adyuta-academy/src/lib/structured-data.ts` (builder JSON-LD)
- `../adyuta-academy/src/lib/schedule.ts`, `../adyuta-academy/src/lib/schedule-path.ts`
- `../adyuta-academy/src/lib/featured-image.ts`
- `../adyuta-academy/src/lib/organization.ts` (dipakai builder)
- `../adyuta-academy/src/layouts/SiteLayout.astro`
- `../adyuta-academy/src/components/Breadcrumb.astro`
- `../adyuta-academy/src/pages/index.astro`
- `../adyuta-academy/src/pages/pelatihan/index.astro`
- `../adyuta-academy/src/pages/pelatihan/[slug].astro`
- `../adyuta-academy/src/pages/jadwal/index.astro`
- `../adyuta-academy/src/pages/jadwal/[year]/[month]/[day]/[slug]/index.astro`
- `../adyuta-academy/src/pages/layanan/index.astro`
- `../adyuta-academy/src/pages/layanan/[slug].astro`
- `../adyuta-academy/src/pages/artikel/index.astro`
- `../adyuta-academy/src/pages/artikel/[slug].astro`
- `../adyuta-academy/src/pages/kontak/index.astro`
- Contoh konten: `src/content/schedules/100-2027-03-01-operator-boiler-kelas-i.md`, `src/content/trainings/operator-boiler-kelas-i.md`

## 2. Pemetaan konten adyuta-academy vs repo ini

Koleksi adyuta-academy (`src/content/`): `articles`, `pages`, `schedules`, `services`, `trainings`.

Padanan dengan repo ini:
- `services` / layanan -> padanan langsung dengan `services` (repo ini). Ada.
- `trainings` -> padanan konsep dengan `training` (repo ini).
- `schedules` -> padanan konsep dengan `training-schedules` (repo ini).
- `articles` -> padanan langsung.
- `pages` -> ada di keduanya.

Perbedaan: repo ini punya koleksi `categories`; adyuta-academy tidak punya folder `categories`, tetapi memakai `pages` dengan `pageType: category` untuk kategori pelatihan.

## 3. Mekanisme penyisipan JSON-LD

### 3.1 Layout pusat (`src/layouts/SiteLayout.astro`)

Layout menerima prop `jsonLd?: Record<string, unknown>` dan merendernya langsung:

```astro
{jsonLd && <script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />}
```

Pola pembuatannya:

1. Route mengambil data koleksi dan menyiapkan URL kanonik, deskripsi, gambar, venue, dan relasi konten.
2. Route memanggil builder dari `src/lib/structured-data.ts`.
3. Builder mengembalikan satu objek dengan `@context` dan `@graph`.
4. Route dapat menambahkan node lanjutan langsung ke `jsonLd['@graph']`—contohnya `Course` dan `FAQPage` pada jadwal detail.
5. Objek tersebut diteruskan ke `SiteLayout` melalui prop `jsonLd`.
6. `SiteLayout` menghasilkan satu script `application/ld+json` dengan `JSON.stringify`.

Dengan demikian, `SiteLayout` tidak membangun entity; ia hanya menyisipkan graph yang sudah disiapkan route.

### 3.2 Breadcrumb JSON-LD terpisah (`src/components/Breadcrumb.astro`)

Komponen Breadcrumb selalu merender script JSON-LD `BreadcrumbList` sendiri (dari item breadcrumb visual), terpisah dari prop `jsonLd` layout. Akibatnya halaman yang memakai Breadcrumb + graph layout dapat memiliki lebih dari satu script `application/ld+json`.

### 3.3 Script JSON-LD manual

Beberapa halaman menambah JSON-LD manual lewat `<Fragment slot="head">` (mis. FAQPage/HowTo hardcoded) tanpa lewat builder graph. Pada halaman jadwal detail, FAQ tidak dibuat sebagai script terpisah: node `FAQPage` ditambahkan ke `jsonLd['@graph']` sebelum objek dikirim ke `SiteLayout`.

## 4. Builder JSON-LD (`src/lib/structured-data.ts`)

### 4.1 `createPageGraph(...)`

Membuat `@context: https://schema.org` + `@graph`:
1. `Organization` (`${siteUrl}#organization`) dari `src/lib/organization.ts` (nama/legalName, logo, email, telephone, PostalAddress ID).
2. `WebPage` / `[pageType, 'WebPage']` dengan `@id: ${url}#webpage`, `url`, `name`, `description`, `publisher` -> Organization; `mainEntity` -> `primaryEntity.@id` bila ada.
3. `primaryEntity` (opsional) dimasukkan ke graph.
4. `ItemList` (`#schedule-list`, "Jadwal pelatihan terdekat") jika `scheduleItems` ada. Tiap item: `ListItem` berisi `Event` (`#event` per URL jadwal, name/description/url/startDate/endDate, `eventStatus: EventScheduled`, organizer Organization, image opsional, location Place+PostalAddress).
5. `HowTo` (`#howto-registration`) jika `howTo.steps` ada.

Catatan bukti: parameter `breadcrumbs` diterima tetapi tidak digunakan untuk membuat node `BreadcrumbList`. Komentar fungsi menyebut "Organization, WebPage, BreadcrumbList", namun implementasi graph saat ini tidak menambah BreadcrumbList. Breadcrumb JSON-LD dibuat oleh `Breadcrumb.astro` sebagai script terpisah.

### 4.2 `createCourseGraph(...)`

Untuk halaman program pelatihan:
- memanggil `createPageGraph` dengan `primaryEntity` `Course` (`#course`, name/description/url/image opsional, provider Organization, `inLanguage: id-ID`).
- menambah `hasCourseInstance` ke Course bila ada instance: tiap instance `CourseInstance` (`courseMode` opsional, `startDate`, `endDate`, `location` Place/PostalAddress opsional).
- meneruskan `scheduleItems` ke `createPageGraph` (jadi juga jadi `ItemList` Event).
- menambah `FAQPage` (`#faq`) bila `course.faqs` ada.

### 4.3 `createServiceGraph(...)`

Untuk halaman layanan:
- membuat primary entity `Service` (`@type: Service`, `@id` default `${url}#service`, name/description/url).
- memanggil `createPageGraph` dengan primaryEntity tersebut.
- Tidak menambah field Service lain (mis. serviceType/provider/areaServed/offers) pada implementasi saat ini.

### 4.4 `createArticleGraph(...)`

Untuk halaman artikel:
- membuat primary entity `Article` (`#article`, headline/description/url/mainEntityOfPage/datePublished/dateModified/author Person/publisher Organization/inLanguage `id-ID`/about -> DefinedTerm/image opsional).
- memanggil `createPageGraph` dengan primaryEntity Article.
- menambah node `DefinedTerm` (`#defined-term`, inDefinedTermSet `#article-defined-terms`) ke graph.

## 5. Pola per tipe halaman/konten

### 5.1 Beranda (`src/pages/index.astro`)

- Builder: `createPageGraph` (page-level Organization+WebPage) + `scheduleItems` dari jadwal homepage.
- Data jadwal homepage: draft dibuang, status `scheduled/ongoing`, `endDate >= today` (timezone Asia/Jakarta), urut startDate/id, max 6.
- `scheduleItems` dipetakan ke Event ItemList: `name` = `program` (fallback title), `description`, `url` dari `schedulePath()`, `startDate/endDate`, `image` absolut (featured image training terkait, bila ada), `venue` dinormalisasi.
- Manual JSON-LD tambahan di head: `FAQPage` dan `HowTo` hardcoded (`homepageFaq`, `homepageHowTo`).
- Juga ada Breadcrumb? Tidak ada komponen Breadcrumb di home; breadcrumb JSON-LD terpisah tidak dirender.

### 5.2 Pelatihan - katalog (`src/pages/pelatihan/index.astro`)

- Tidak memakai builder graph / tidak ada prop `jsonLd` ke layout.
- Manual JSON-LD di head: `FAQPage` (`catalogFaq`) dan `HowTo` (`catalogHowTo`) hardcoded.
- Ada komponen `Breadcrumb` -> menghasilkan `BreadcrumbList` script terpisah.
- Tidak ada node Organization/WebPage/Course dari builder.

### 5.3 Pelatihan - detail program / kategori (`src/pages/pelatihan/[slug].astro`)

`getStaticPaths()` menghasilkan:
- **Kategori** dari `pages` (`pageType === 'category'`, tidak draft): props program dalam kategori.
- **Training** dari `trainings` tidak draft: props `featuredImage`, `blocks`, `relatedArticles` (artikel terbit terkait `trainingId`, urut updatedDate desc, max 3), `upcomingSchedules`.

`upcomingSchedules` (untuk JSON-LD training): jadwal tidak draft, `trainingSlug` cocok, `endDate >= today`, status `scheduled`/`ongoing`; venue dinormalisasi.

Ekstraksi dari blocks (konten-rendered):
- FAQ: block `type === 'training-faq'` -> `{question, answer}`.
- HowTo: block `id === 'cara-mendaftar'` -> item `title/description` dipetakan ke `{name, text}`.

Cabang JSON-LD:
- `kind === 'training'` -> `createCourseGraph`.
  - `course`: name/title, description, url kanonik `/pelatihan/{slug}/`, image absolut dari featured image (opsional), `instances` dari upcomingSchedules (`startDate`, `endDate`, `venue`), `faqs`.
  - `scheduleItems`: name schedule title, description = deskripsi training, url dari `schedulePath()`, start/end, image training, venue.
  - `howTo`: "Cara mendaftar {title}" + langkah dari block.
- `kind === 'category'` -> `createPageGraph` saja (Organization + WebPage), tanpa primaryEntity/Course/Event.

Graph efektif training: Organization + WebPage(mainEntity #course) + Course + CourseInstance[] + ItemList Event (jadwal mendatang) + HowTo opsional + FAQPage opsional + BreadcrumbList terpisah dari komponen.

Catatan: jadwal direpresentasikan ganda (CourseInstance di Course dan Event di ItemList). Deskripsi Event ItemList memakai deskripsi training.

### 5.4 Jadwal - indeks (`src/pages/jadwal/index.astro`)

- Memuat jadwal terbit, urut `startDate` lalu `id`, venue dinormalisasi.
- Ada Breadcrumb -> BreadcrumbList script terpisah.
- Tidak meneruskan `jsonLd` ke `SiteLayout` (tidak ada graph page-level builder).

### 5.5 Jadwal - detail (`src/pages/jadwal/[year]/[month]/[day]/[slug]/index.astro`)

- Path dari `startDate` (`YYYY/MM/DD`) + `scheduleSlug`; hanya draft false.
- URL kanonik: `/jadwal/YYYY/MM/DD/{scheduleSlug}/` (konsisten dengan `schedulePath()`).
- Venue dinormalisasi (`resolveScheduleVenue`, fallback nama/alamat organisasi).
- FAQ dari block `training-faq`; HowTo dari block `id: cara-mendaftar`.

#### Cara pembuatan graph jadwal detail

Route terlebih dahulu menyiapkan data dari schedule dan training:

- `canonical` dibentuk dari `Astro.url.pathname` dan `siteUrl`.
- `trainingUrl` dibentuk dari slug training jika training ditemukan.
- `eventImage` dibentuk menjadi URL absolut dari `training.featuredImage.src` jika tersedia.
- `venue` dinormalisasi melalui `resolveScheduleVenue(schedule.venue)`.
- block `training-faq` dipetakan menjadi pasangan `question`/`answer`.
- block dengan `id === 'cara-mendaftar'` dipetakan menjadi langkah `{ name, text }`.

Kemudian route memanggil `createPageGraph` dengan `primaryEntity` berupa `Event`:

```js
primaryEntity: {
  '@type': 'Event',
  '@id': canonical + '#event',
  name: schedule.title,
  description: schedule.description,
  startDate: schedule.startDate,
  endDate: schedule.endDate,
  ...(eventImage ? { image: eventImage } : {}),
  eventStatus: schedule.status === 'cancelled'
    ? 'https://schema.org/EventCancelled'
    : schedule.status === 'postponed'
      ? 'https://schema.org/EventPostponed'
      : 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: { '@type': 'Place', name: venue.name, address: { '@type': 'PostalAddress', streetAddress: venue.address, addressCountry: 'ID' } },
  organizer: { '@id': new URL('/', siteUrl).href + '#organization' },
  about: trainingUrl ? { '@id': trainingUrl + '#course' } : undefined,
}
```

Jika training dan `trainingUrl` tersedia, route menambahkan node `Course` langsung ke graph:

```js
(jsonLd['@graph'] as Record<string, unknown>[]).push({
  '@type': 'Course',
  '@id': trainingUrl + '#course',
  name: training.title,
  description: training.description,
  url: trainingUrl,
  provider: { '@id': new URL('/', siteUrl).href + '#organization' },
  inLanguage: 'id-ID',
});
```

`Event.about` menunjuk ke `Course.@id`; kode aktual tidak memakai `performer` untuk relasi ini.

Jika langkah pendaftaran ditemukan, `createPageGraph` menambahkan `HowTo` ke graph. Jika FAQ ditemukan, route menambahkan `FAQPage` langsung ke `jsonLd['@graph']`. Setelah semua node selesai, graph diteruskan ke `SiteLayout`. Breadcrumb visual dan `BreadcrumbList` dibuat terpisah oleh `Breadcrumb.astro`.

Graph efektif: Organization + WebPage(mainEntity Event) + Event + Course opsional + HowTo opsional + FAQPage opsional, ditambah BreadcrumbList pada script terpisah.

Pemetaan status aktual: `cancelled`->EventCancelled, `postponed`->EventPostponed, lainnya (`scheduled`/`ongoing`/`completed`) -> EventScheduled.

### 5.6 Layanan - indeks (`src/pages/layanan/index.astro`)

- Tidak memakai builder graph / tidak ada prop `jsonLd`.
- Manual JSON-LD di head: `FAQPage` dan `HowTo` hardcoded (`serviceFaq`, `serviceHowTo`).
- Ada Breadcrumb -> BreadcrumbList script terpisah.

### 5.7 Layanan - detail (`src/pages/layanan/[slug].astro`)

- Data: service tidak draft; resolve parent service (`parentSlug`) untuk breadcrumb; ambil pricing dari manifest (untuk UI, bukan JSON-LD).
- URL kanonik: `/layanan/{slug}/`.
- Breadcrumb visual + breadcrumbs untuk builder (termasuk parent bila ada).

Builder: `createServiceGraph`:

```js
createServiceGraph({
  url: canonical,
  title: service.title,
  description: service.description,
  breadcrumbs,
  service: { name: service.title, description: service.description, url: canonical },
});
```

Graph efektif: Organization + WebPage(mainEntity #service) + Service(#service, name/description/url) + BreadcrumbList terpisah dari komponen.

Catatan: tidak ada FAQ/HowTo/Offer/serviceType/provider/areaServed di graph layanan saat ini.

### 5.8 Artikel - indeks (`src/pages/artikel/index.astro`)

- Listing artikel terbit (`type === 'article'`), pagination.
- Ada Breadcrumb -> BreadcrumbList terpisah.
- Tidak ada builder graph / prop `jsonLd`.

### 5.9 Artikel - detail/listing (`src/pages/artikel/[slug].astro`)

Route ini menangani dua mode:
- **article detail** (`kind === 'article'`): builder `createArticleGraph`.
- **listing pagination** (`kind === 'listing'`, slug numerik halaman): tanpa JSON-LD builder.

Detail artikel:
- Data: artikel terbit `type === 'article'`; relatedTraining dari `trainingId`; otherArticles.
- Image untuk graph: `article.images?.[0]` atau fallback `article.image`.

```js
createArticleGraph({
  url: articleUrl,
  title: article.title,
  description: article.description,
  pubDate: article.pubDate,
  updatedDate: article.updatedDate,
  author: article.author,
  image: heroImage?.src,
  definedTerm: article.definedTerm,
});
```

Graph efektif: Organization + WebPage(mainEntity #article) + Article(#article) + DefinedTerm(#defined-term) + BreadcrumbList terpisah.

### 5.10 Kontak (`src/pages/kontak/index.astro`)

- Builder: `createPageGraph` dengan `pageType: 'ContactPage'`, URL kanonik `/kontak/`, title/description dari konten page.
- Tidak ada primaryEntity/scheduleItems/HowTo.
- Graph efektif: Organization + WebPage[ContactPage,WebPage] + BreadcrumbList terpisah.

## 6. Ringkasan per halaman

| Halaman | Builder graph | Entity utama | FAQ/HowTo JSON-LD | BreadcrumbList |
|---|---|---|---|---|
| Beranda `/` | `createPageGraph` | WebPage + ItemList Event jadwal | Manual (FAQ+HowTo hardcoded) | Tidak ada komponen Breadcrumb |
| Pelatihan katalog `/pelatihan/` | Tidak ada | - | Manual (FAQ+HowTo hardcoded) | Komponen Breadcrumb (script terpisah) |
| Pelatihan detail `/pelatihan/[slug]` | `createCourseGraph` | Course (+CourseInstance, ItemList Event) | Dari blocks via builder | Komponen Breadcrumb |
| Kategori pelatihan `/pelatihan/[slug]` (pageType category) | `createPageGraph` | WebPage | Tidak ada | Komponen Breadcrumb |
| Jadwal indeks `/jadwal/` | Tidak ada | - | Tidak ada | Komponen Breadcrumb |
| Jadwal detail `/jadwal/.../[slug]/` | `createPageGraph` | Event | FAQ manual ke graph + HowTo via builder (dari blocks) | Komponen Breadcrumb |
| Layanan indeks `/layanan/` | Tidak ada | - | Manual (FAQ+HowTo hardcoded) | Komponen Breadcrumb |
| Layanan detail `/layanan/[slug]` | `createServiceGraph` | Service | Tidak ada | Komponen Breadcrumb |
| Artikel indeks `/artikel/` | Tidak ada | - | Tidak ada | Komponen Breadcrumb |
| Artikel detail `/artikel/[slug]` | `createArticleGraph` | Article + DefinedTerm | Tidak ada | Komponen Breadcrumb |
| Artikel pagination `/artikel/[n]` (route [slug]) | Tidak ada | - | Tidak ada | Komponen Breadcrumb |
| Kontak `/kontak/` | `createPageGraph` (`ContactPage`) | WebPage | Tidak ada | Komponen Breadcrumb |

## 7. Temuan penting (berbasis bukti)

1. **Pusat graph ada di `src/lib/structured-data.ts`** (`createPageGraph`, `createCourseGraph`, `createServiceGraph`, `createArticleGraph`); halaman menyiapkan data lalu menyuntikkan ke `SiteLayout`.
2. **BreadcrumbList dipisah**: selalu dari `Breadcrumb.astro`; param `breadcrumbs` pada builder tidak dipakai untuk node BreadcrumbList graph.
3. **Ada dua gaya JSON-LD**: graph builder (Organization/WebPage/entity) vs script manual FAQ/HowTo hardcoded di head (beranda, katalog pelatihan, indeks layanan).
4. **FAQ/HowTo halaman detail diturunkan dari blocks** (`training-faq`, block `id: cara-mendaftar`) sehingga selaras dengan konten.
5. **Jadwal punya dua representasi**: Event primary entity di detail jadwal; pada pelatihan/beranda jadwal tampil sebagai `ItemList` Event, dan pelatihan juga menambah `CourseInstance`.
6. **Normalisasi data**: `resolveScheduleVenue()` fallback ke organisasi; `resolveTrainingFeaturedImage()` fallback gambar/alt; `schedulePath()` membentuk URL jadwal kanonik.
7. **Filter data JSON-LD**: jadwal hanya draft false; jadwal mendatang/aktif untuk training/home disaring by tanggal/status.
8. **Status event**: detail jadwal memetakan `cancelled/postponed` eksplisit, sisanya ke `EventScheduled`.
9. **Relasi Event–Course**: detail jadwal memakai `Event.about` ke `Course.@id`, lalu menambahkan node `Course` terpisah dengan `provider`; bukan `Event.performer`.
10. **Gambar event**: detail jadwal memasukkan gambar featured training sebagai `Event.image` bila tersedia.
11. **Keterbatasan implementasi saat ini (fakta kode)**: tidak semua halaman index punya graph builder; service graph minimal; article graph mewajibkan `definedTerm` sesuai schema konten; breadcrumbs graph belum dipakai; detail jadwal tidak memancarkan `Offer`, harga, mata uang, atau URL pendaftaran.

## 8. Implikasi praktis untuk adopsi ke repo ini

Saat mengadopsi pola ke repo `tnvcertification`, pertahankan batasan repo ini (lihat AGENTS): JSON-LD harus akurat, mencerminkan konten yang terlihat, tidak memalsukan field, dan memakai SSOT `site.ts` untuk identitas organisasi/kontak.

Pola adyuta-academy yang bisa diadopsi secara selektif:
- **Service detail**: builder graph Service + WebPage + BreadcrumbList; tambahkan field faktual yang didukung (mis. `provider` @id Organization, `serviceType`, `areaServed`) hanya jika datanya nyata/terkonfigurasi.
- **Training/Course detail**: Course + CourseInstance/ItemList Event untuk jadwal terkait; pastikan jadwal yang dipakai nyata dan status/tanggal akurat.
- **Schedule/Event detail**: Event primary entity dengan start/end/status/location/organizer/image dan relasi `about` ke Course yang sesuai data. Jangan mengganti relasi tersebut menjadi `performer` tanpa bukti dari implementasi sumber.
- **Article**: Article + metadata publikasi/update/author/image/DefinedTerm hanya jika field tersebut memang ada di konten.
- **Index pages**: FAQ/HowTo hanya jika FAQ/langkah benar-benar dirender dan valid; jangan tambahkan schema "demi SEO".
- **Breadcrumb**: pilih satu strategi konsisten (BreadcrumbList di graph atau script terpisah) agar tidak duplikatif/kontradiktif.
- **Organization node**: definisikan sekali dari SSOT (`site.ts`/config) dan referensikan via `@id`.

Checklist adopsi aman:
- `@id`/`url` kanonik konsisten dengan route aktual.
- Tanggal pakai metadata konten nyata (ISO 8601).
- `EventScheduled/Postponed/Cancelled` sesuai status nyata.
- `location`/`venue` hanya dari data yang ada.
- `image` absolut dan benar-benar terkait halaman/konten.
- `FAQPage`/`HowTo` hanya bila markup/konten terlihat mendukung.
- Jangan emit field opsional yang tidak didukung data.
- Validasi JSON-LD hasil render.
