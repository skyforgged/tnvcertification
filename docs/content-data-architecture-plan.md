# Rencana Arsitektur Data Konten YAML dan Typed Content Blocks

**Status:** proposal arsitektur dengan pilot validasi YAML P16 yang terisolasi; migrasi produksi belum disetujui.
**Cakupan:** pages, services, articles, trainings, schedules, dan komposisi halaman.

## 1. Tujuan

Repository saat ini memakai file Markdown dengan YAML Frontmatter. Walaupun aturan frontmatter-only sudah ada, ekstensi Markdown tetap membuka persepsi bahwa body Markdown merupakan tempat authoring yang sah. Rencana ini mengusulkan satu sumber konten terstruktur: dokumen YAML utuh, tanpa frontmatter delimiter, Markdown Body, atau HTML bebas.

Prinsip arsitektur: **Content = Data, Presentation = Astro Components.**

- YAML menjadi satu-satunya format authoring konten editorial.
- Zod menjadi kontrak validasi dan sumber tipe TypeScript.
- Astro memuat data tervalidasi dan merendernya melalui registry komponen.
- Setiap block memakai discriminator type dan schema yang eksplisit.
- JSON boleh dipakai untuk payload runtime, pertukaran data, dan test fixture, tetapi bukan format authoring kedua untuk collection yang sama.
- site.ts tetap menjadi SSOT identitas perusahaan, kontak, navigasi, dan konfigurasi bersama.

## 2. Model dokumen

Setiap file YAML adalah satu dokumen data. Contoh konseptual:

```yaml
schemaVersion: 1
contentType: service
id: service-iso-9001
slug: iso-9001
lang: id
translationKey: service.iso-9001
title: Sertifikasi ISO 9001
metaDescription: Informasi mengenai sertifikasi sistem manajemen mutu ISO 9001.
pubDate: 2026-01-15
updatedDate: 2026-12-14
featuredImage:
  src: /images/services/iso-9001.webp
  alt: Sertifikasi ISO 9001 adalah penilaian kesesuaian sistem manajemen mutu.
blocks:
  - type: hero
    intro: Sertifikasi ISO 9001 adalah ...
  - type: content-section
    title: Mengenal ISO 9001
    content:
      - type: paragraph
        text: ISO 9001 merupakan standar sistem manajemen mutu ...
```

Contoh ini menunjukkan arah model, bukan schema final. Audit kode harus menentukan apakah hero menyimpan intro sendiri atau memakai field khusus dokumen. Jangan membuat intro ganda.

### Metadata bersama

Field yang dapat dipakai lintas collection: schemaVersion, contentType, id, slug, lang, translationKey, title, metaDescription, featuredImage, images, pubDate, updatedDate, dan status publikasi. Field khusus tetap dipisahkan menurut entitas.

- Service: serviceId, serviceSlug, kategori dan cakupan.
- Article: kategori dan serviceId eksplisit bila terkait.
- Training: identitas program dan relasi opsional yang eksplisit.
- Schedule: referensi training wajib, tanggal, waktu, lokasi dan detail sesi.
- Page: identitas route dan komposisi halaman.
- Category: identitas kategori dan relasi bahasa.

Jangan menyimpulkan relasi dari judul, label, kategori, atau slug. Jangan menduplikasi data perusahaan dari site.ts.

## 3. Taksonomi editorial blocks

Dua belas block editorial menjadi katalog awal: sepuluh block awal ditambah `howto` dan `definedTerm`. Semua block harus memiliki schema Zod, tipe turunan, renderer Astro, fixture valid/invalid, dan dokumentasi.

| Type | Tujuan | Field inti | Aturan |
|---|---|---|---|
| paragraph | Paragraf teks | text | Teks biasa, tanpa HTML mentah. |
| heading | Subjudul | level, text, id opsional | Body hanya H2-H4; tidak boleh melompat level. |
| image | Gambar isi | src, alt, caption opsional, width/height opsional | Alt bermakna; asset harus tersedia. |
| list | Daftar | style, items | Ordered/unordered; item tervalidasi. |
| table | Data tabular | caption, columns, rows | Header eksplisit; jumlah cell konsisten; aksesibel. |
| quote | Kutipan | text, attribution, source opsional | Atribusi/sumber tidak boleh direkayasa. |
| callout | Penekanan informasi | tone, title, text atau items | Tone enum terbatas; bukan pengganti paragraf biasa. |
| faq | Tanya jawab | title opsional, items(question, answer) | Jawaban terlihat; disclosure semantik dan aksesibel. |
| process | Tahapan/alur proses | title opsional, steps(title, description) | Menjelaskan alur atau tahapan proses; tidak otomatis menjadi Schema.org HowTo. |
| cta | Ajakan tindakan | variant, title, text, action(label, href) | Tujuan dan label diizinkan; patuh kebijakan site.ts. |\n| howto | Instruksi untuk menyelesaikan satu tugas | name/title, description opsional, steps, totalTime opsional, tools/supplies opsional | Langkah harus berurutan, dapat ditindaklanjuti, dan terlihat; berbeda dari process yang menggambarkan alur. |\n| definedTerm | Definisi istilah khusus/domain | term, definition, termCode opsional, inDefinedTermSet opsional | Satu istilah dan definisi yang jelas; bukan tempat menaruh paragraf/glosarium bebas. |

### Contoh pola

```yaml
- type: paragraph
  text: ISO 9001 menetapkan persyaratan sistem manajemen mutu.

- type: heading
  level: 2
  text: Tujuan dan ruang lingkup ISO 9001
  id: tujuan-ruang-lingkup

- type: image
  src: /images/articles/audit.webp
  alt: Auditor memeriksa penerapan sistem manajemen mutu.
  caption: Audit dilakukan berdasarkan bukti penerapan sistem.

- type: list
  style: unordered
  items:
    - Kebijakan mutu
    - Sasaran mutu

- type: table
  caption: Contoh aspek sistem manajemen mutu
  columns:
    - key: aspect
      label: Aspek
    - key: evidence
      label: Contoh bukti
  rows:
    - aspect: Pengendalian proses
      evidence: Prosedur dan rekaman pemantauan

- type: quote
  text: Kualitas dikelola melalui proses yang konsisten.
  attribution: Contoh kutipan editorial

- type: callout
  tone: info
  title: Catatan penting
  text: Ruang lingkup sertifikasi harus ditetapkan secara jelas.

- type: faq
  title: Pertanyaan umum
  items:
    - question: Apa tujuan sertifikasi ISO 9001?
      answer: Sertifikasi menilai kesesuaian sistem manajemen mutu terhadap persyaratan standar.

- type: process
  title: Tahapan proses sertifikasi
  steps:
    - title: Pengajuan
      description: Organisasi menyampaikan permohonan dan ruang lingkup.
    - title: Audit
      description: Audit mengevaluasi kesesuaian berdasarkan bukti.

- type: cta
  variant: certification
  title: Ajukan Sertifikasi
  text: Sampaikan kebutuhan sertifikasi organisasi Anda.
  action:
    label: Hubungi Kami
    href: /contact/
```

Contoh kutipan di atas adalah teks ilustratif, bukan kutipan standar atau pihak eksternal.

## 4. Page composition blocks

Block tingkat halaman dibedakan dari elemen editorial. Registry yang sudah ada perlu diaudit dan disatukan, bukan digandakan.

| Type | Tanggung jawab |
|---|---|
| hero | H1, intro, featured image dan eyebrow opsional |
| content-section | Container section berisi typed editorial blocks |
| link-grid | Tautan internal terkurasi |
| listing | Wadah daftar services, trainings, schedules atau articles dari selector |
| upcoming-schedules | Sesi mendatang dari selector jadwal |
| contact | Panel kontak; detail kontak selalu dari site.ts |
| faq | FAQ yang terlihat dan tervalidasi |
| howto | Instruksi prosedural yang dapat dirender dari editorial howto block |
| cta | Ajakan tindakan sesuai kebijakan bisnis |

Hero memiliki satu H1. Intro tepat satu paragraf dan langsung mengikuti H1 pada DOM. Featured image berasal dari field featuredImage. Jangan merender intro dua kali. Aturan intro ID yang dimulai dengan judul diikuti 'adalah' dan EN yang dimulai dengan judul diikuti 'is' tetap berlaku.

content-section menjadi container dengan judul opsional dan array content blocks. Layout seperti editorial, numbered-grid, bento, highlight, feature-list, dan comparison hanya mengubah presentasi, bukan makna atau urutan konten.

## 5. Schema dan validasi

### Validasi struktur

- Hanya type yang terdaftar yang diterima; unknown block menggagalkan validasi.
- Field wajib/opsional didefinisikan per block; unknown fields ditolak.
- Hindari any dan catch-all object.
- String, array, URL, anchor ID, dan asset path memiliki batas serta aturan eksplisit.
- Table memiliki jumlah cell konsisten dengan columns.
- FAQ memiliki question dan answer non-kosong.
- CTA hanya menerima variant dan tujuan yang diizinkan.
- Registry renderer harus exhaustif terhadap discriminated union.

### Validasi semantik

- Satu H1 per halaman, dimiliki hero/page title.
- Heading body hanya H2-H4 dan tidak melompat tingkat.
- Intro tepat satu paragraf setelah H1.
- Setiap entri publish memiliki satu featuredImage.
- metaDescription unik dan terpisah dari intro serta alt.
- Pasangan ID/EN diverifikasi lewat translationKey dan content type.
- Relasi antarkoleksi memakai ID eksplisit.
- Tidak ada batas jumlah artikel/terjemahan yang arbitrer.
- Kebijakan konsultasi dan larangan internal service-status copy tetap menjadi build gate.

### Validasi hasil render

Periksa DOM semantik, urutan block, H1/intro, table/list/image, alt text, link keyboard-accessible, FAQ disclosure, canonical, sitemap, metadata, dan JSON-LD. Structured data hanya boleh menggambarkan konten yang benar-benar terlihat dan didukung.

## 6. Alur implementasi Astro

1. YAML dimuat melalui mekanisme Content Collections/loader yang sesuai versi Astro repository.
2. Zod memvalidasi envelope dan discriminated blocks.
3. Validator lintas-entry memeriksa slug, relasi, bahasa, dan keunikan.
4. Selector bersama memilih entry untuk route.
5. Typed renderer memetakan type ke komponen Astro yang telah terdaftar.
6. Layout khusus entitas mengatur komposisi halaman.
7. Audit build memeriksa DOM, SEO, gambar, canonical, sitemap, dan JSON-LD.

Jangan melakukan dynamic import dari nama komponen yang ditulis bebas di YAML. Jangan memilih API loader sebelum memeriksa versi Astro dan pola Content Collections yang sekarang dipakai.

## 7. Struktur direktori target (konseptual)

```text
src/
  content/
    config.ts
    pages/
    services/
    articles/
    trainings/
    schedules/
    categories/
  content-blocks/
    schemas/
    components/
    renderers/
  data/
    pages.ts
    services.ts
    articles.ts
    trainings.ts
    schedules.ts
```

Audit implementasi menentukan apakah struktur ini mengadaptasi folder dan komponen saat ini. Jangan memindahkan berkas hanya demi meniru contoh.

## 8. Tahapan migrasi

### Fase 0 — Audit dan keputusan
- Inventaris collection, format file, schema, loader, renderer, validator, route, dan test.
- Petakan seluruh block yang telah ada dan field khusus per entitas.
- Setujui format file, envelope, schema, aturan H1/intro, nested blocks, dan inline formatting.
- Kriteria selesai: keputusan arsitektur jelas; tidak ada asumsi implementasi yang belum diperiksa.

### Fase 1 — Schema dan renderer dasar
- Implementasikan schema Zod dan typed registry.
- Implementasikan dua belas editorial blocks, termasuk howto dan definedTerm.
- Buat fixture valid/invalid dan tes unknown block/field.
- Kriteria selesai: halaman uji dirender dari YAML tanpa Markdown parser/body.

### Fase 2 — Pilot satu halaman
- Pilih halaman representatif dengan risiko migrasi rendah.
- Konversi tanpa mengubah URL, metadata SEO, atau isi publik yang disetujui.
- Bandingkan DOM, tampilan, heading, gambar, internal links, canonical, JSON-LD, dan sitemap.
- Kriteria selesai: parity diterima dan rollback tersedia.

### Fase 3 — Migrasi per jenis konten
- Migrasikan halaman statis utama, lalu service, article, training, schedule, dan category.
- Kerjakan dalam kelompok kecil; jangan gabungkan migrasi konten dengan redesign atau perubahan SEO besar.
- Pertahankan slug, translationKey, serviceId, tanggal, asset path, dan relasi.

### Fase 4 — Pembersihan
- Hapus dukungan Markdown Body setelah semua consumer berpindah.
- Ubah CONTENT-014 menjadi pemeriksaan dokumen YAML murni dan tolak file Markdown editorial baru.
- Hapus parser/validator Markdown yang tidak lagi digunakan.
- Pertahankan seluruh aturan editorial, SEO, bilingual, relasi, dan sitemap yang masih relevan.

### Fase 5 — Dokumentasi dan operasional
- Perbarui AGENTS.md, dokumentasi blocks/layouts, dan standar editorial.
- Sediakan template YAML per entitas.
- Dokumentasikan prosedur penambahan block: schema, tipe, komponen, registry, fixture, test, dokumentasi.

## 9. Schema versioning dan rollback

- Setiap dokumen menyimpan schemaVersion.
- Perubahan breaking membutuhkan migrasi data dan catatan perubahan.
- Migrasi harus idempotent dan tidak boleh membuang informasi.
- Simpan riwayat sumber lama di Git sampai parity diterima.
- Jangan menghapus parser lama sebelum seluruh consumer dan test berpindah.

## 10. Kriteria penerimaan

1. Tidak ada Markdown Body pada konten editorial.
2. Tidak ada HTML mentah yang disisipkan dari YAML.
3. Semua block memiliki schema, tipe, renderer, dan tes.
4. Unknown block type/field menggagalkan validasi.
5. Heading hierarchy, satu H1, dan intro tervalidasi dari data serta DOM.
6. FAQ, process, table, list, image, dan CTA menghasilkan HTML semantik.
7. Relasi bahasa dan antarkoleksi tetap eksplisit.
8. URL, canonical, metadata, JSON-LD, dan sitemap tetap benar.
9. Jumlah artikel tidak dibatasi angka tetap.
10. Build dan seluruh test relevan berhasil pada lingkungan repository yang ditentukan.
11. Tampilan dan aksesibilitas pilot diperiksa, bukan hanya build.

## 11. Keputusan yang masih terbuka

| Topik | Usulan awal |
|---|---|
| Format authoring | YAML saja |
| Ekstensi | .yaml |
| Model isi | Array typed blocks |
| Pemilik H1 | Hero/page title |
| Intro | Field khusus hero atau paragraph pertama dengan validasi posisi |
| Nested blocks | Hanya pada container yang diizinkan |
| Inline link/emphasis | Model inline marks atau block khusus; bukan HTML/Markdown bebas |
| FAQ/process/howto/definedTerm | Block mandiri atau nested dalam section, ditetapkan konsisten |
| Envelope | Field bersama reusable, schema khusus per collection |
| Versioning | schemaVersion |

Pertanyaan yang wajib dijawab sebelum implementasi:

1. Apakah intro menjadi field khusus pada hero atau paragraph pertama yang divalidasi posisinya?
2. Apakah heading/paragraph boleh berada langsung pada array halaman atau wajib di dalam content-section?
3. Bagaimana link, emphasis, istilah, dan superscript direpresentasikan tanpa Markdown/HTML?
4. Apakah FAQ dan process boleh berdiri sendiri sekaligus menjadi isi section?
5. Seberapa jauh envelope metadata dibagi lintas collection?

## 12. Batas proposal

Dokumen ini tidak mengizinkan migrasi massal, perubahan route/URL, redesign, perubahan SEO, perubahan site.ts, atau perubahan kebijakan bisnis. Implementasi baru dimulai setelah keputusan desain disetujui dan audit selesai.

## 13. Dokumentasi terkait

- AGENTS.md — aturan kerja dan batasan arsitektur.
- docs/components-blocks-layouts.md — katalog blocks, renderer, layout, dan presentasi.
- docs/content-editorial-standards.md — mutu editorial dan aturan validasi.
- docs/agent-operational-memory.md — prosedur Git dan validasi operasional.

Dokumen ini adalah proposal arsitektur data; bukan pengganti standar editorial atau standar komponen.

## 14. Implementasi pilot YAML P16

Pilot terbatas telah ditambahkan untuk memverifikasi bahwa Astro Content Layer dapat memuat dan memvalidasi dokumen YAML utuh tanpa frontmatter atau Markdown body.

- Loader menggunakan `glob()` dari `astro/loaders` pada direktori `docs/drafts`.
- Collection bernama `articleDrafts` terpisah dari collection publik `articles`.
- Pola file dibatasi ke pasangan P16 `p16-document-control-iso9001-*.yaml`.
- Zod memvalidasi envelope, metadata, 16 atau lebih content section, typed nested blocks, minimal tiga H3 per section, ID section unik, dan konsistensi kolom/baris tabel.
- Draft collection tidak dikonsumsi oleh route artikel, daftar artikel, related content, maupun sitemap.
- File di `docs/drafts` tidak menjadi URL publik dan tidak memengaruhi jumlah artikel publik.

Pilot ini membuktikan jalur pemuatan dan validasi data, bukan penyelesaian renderer YAML produksi. Renderer untuk seluruh typed blocks, preview editorial yang aman, migrasi collection publik, dan tes parity visual/SEO masih menjadi pekerjaan terpisah. Jangan mengubah status P16 menjadi published atau memindahkannya ke collection publik sebelum duplikasi topik terhadap artikel `0010` dan `0011` ditinjau serta gambar final tersedia.
