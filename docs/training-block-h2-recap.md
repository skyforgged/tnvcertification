# Rekap isi konten training per entri

> Catatan: tabel di bawah adalah snapshot historis 28 entri pada 2026-11-29. Katalog
> saat ini sudah berkembang menjadi 54 entri (27 program ID + 27 pasangan EN); daftar
> kelengkapan program terbaru berada di A5 pada spesifikasi jadwal pelatihan.

Rekap dibuat 2026-11-29 dari 28 entri di `src/content/training/`, setelah pembaruan konten cGMP. Tabel di bawah diurutkan dari konten paling sedikit ke paling banyak, sehingga entri yang perlu diperluas berada di atas.

## Temuan singkat

- 22 dari 28 entri masih memakai struktur yang sama: 2 blok, 1 blok isi di luar `hero`, 1 H2, 3 H3, dan 82 sampai 110 kata isi di luar `hero`.
- Dua entri paling minim adalah ID 111 dan 112, masing-masing 82 kata isi di luar `hero`.
- Entri ID 100 dan EN 200 (cGMP) sudah diperluas menjadi 16 blok, 15 H2, dan 72 H3. Entri ID 104 dan EN 204 (ISO 14001) memiliki 17 blok, 16 H2, 66 H3, serta masing-masing 2.165 dan 2.294 kata isi di luar `hero`.
- Dua entri FSSC 22000 juga berada di luar kategori minim: 16 blok, 15 H2, 61 H3, dan lebih dari 2.200 kata isi di luar `hero`.

Jadi, jika yang dicari adalah entri dengan isi paling sedikit, lihat 22 baris pertama. Enam entri kaya konten berada di bawah.

## Cara menghitung

- **Blok** adalah panjang array `blocks` di frontmatter, termasuk `hero`.
- **Non-hero** adalah jumlah blok setelah `hero` dibuang.
- **H2 konten** mengikuti aturan `parseFrontmatterContent` di `src/lib/content-validation.ts`. `hero` menghasilkan H1, bukan H2. `content-section`, `link-grid`, `listing`, `upcoming-schedules`, dan `contact` menghasilkan H2 hanya jika punya `title` atau `eyebrow`. `faq`, `howto`, dan `cta` selalu menghasilkan H2.
- **H3 konten** adalah jumlah `items` pada `content-section` dan `link-grid`, ditambah `steps` pada `howto`.
- **Kata isi** dihitung dari kolom teks editorial pada blok: `eyebrow`, `title`, `description`, `question`, `answer`, `alt`, `caption`, `actionLabel`, `emptyTitle`, `emptyDescription`, `emptyActionLabel`, `label`, `email`, `phone`, dan `address`. Kolom teknis seperti `type`, `id`, `surface`, `layout`, `schema`, `src`, `href`, `url`, `source`, dan `variant` tidak dihitung.
- **Kata isi tanpa hero** memakai aturan yang sama dengan blok `hero` dibuang. Ini angka utama untuk menilai kedalaman isi.
- **Kata semua blok** masih menyertakan teks `hero`, terutama judul dan deskripsi pembuka.

## Peringkat per entri

| # | Entri | Bahasa | Blok | Non-hero | H2 | H3 | Kata isi tanpa hero | Kata semua blok |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `111 · Pelatihan Auditor Internal ISO 50001 · pelatihan-auditor-internal-iso-50001.md` | id | 2 | 1 | 1 | 3 | 82 | 115 |
| 2 | `112 · Pelatihan Auditor Internal ISO 9001 · pelatihan-auditor-internal-iso-9001.md` | id | 2 | 1 | 1 | 3 | 82 | 115 |
| 3 | `102 · Pelatihan Auditor Internal IATF 16949 · pelatihan-auditor-internal-iatf-16949.md` | id | 2 | 1 | 1 | 3 | 87 | 121 |
| 4 | `106 · Pelatihan Auditor Internal ISO 17025 · pelatihan-auditor-internal-iso-17025.md` | id | 2 | 1 | 1 | 3 | 87 | 121 |
| 5 | `107 · Pelatihan Auditor Internal ISO 22000 · pelatihan-auditor-internal-iso-22000.md` | id | 2 | 1 | 1 | 3 | 87 | 121 |
| 6 | `108 · Pelatihan Auditor Internal ISO 22301 · pelatihan-auditor-internal-iso-22301.md` | id | 2 | 1 | 1 | 3 | 87 | 121 |
| 7 | `109 · Pelatihan Auditor Internal ISO 27001 · pelatihan-auditor-internal-iso-27001.md` | id | 2 | 1 | 1 | 3 | 87 | 121 |
| 8 | `113 · Pelatihan Internal Auditor Migrasi ISO 14001 · pelatihan-internal-auditor-migrasi-iso-14001.md` | id | 2 | 1 | 1 | 3 | 88 | 124 |
| 9 | `103 · Pelatihan Auditor Internal ISO 13485 · pelatihan-auditor-internal-iso-13485.md` | id | 2 | 1 | 1 | 3 | 92 | 127 |
| 10 | `105 · Pelatihan Auditor Internal ISO 15189 · pelatihan-auditor-internal-iso-15189.md` | id | 2 | 1 | 1 | 3 | 92 | 127 |
| 11 | `211 · ISO 50001 Internal Auditor Training · 0211-iso-50001-en.md` | en | 2 | 1 | 1 | 3 | 94 | 127 |
| 12 | `212 · ISO 9001 Internal Auditor Training · 0212-iso-9001-en.md` | en | 2 | 1 | 1 | 3 | 94 | 127 |
| 13 | `110 · Pelatihan Auditor Internal ISO 45001 · pelatihan-auditor-internal-iso-45001.md` | id | 2 | 1 | 1 | 3 | 97 | 133 |
| 14 | `202 · IATF 16949 Internal Auditor Training · 0202-iatf-16949-en.md` | en | 2 | 1 | 1 | 3 | 99 | 133 |
| 15 | `206 · ISO 17025 Internal Auditor Training · 0206-iso-17025-en.md` | en | 2 | 1 | 1 | 3 | 99 | 133 |
| 16 | `207 · ISO 22000 Internal Auditor Training · 0207-iso-22000-en.md` | en | 2 | 1 | 1 | 3 | 99 | 133 |
| 17 | `208 · ISO 22301 Internal Auditor Training · 0208-iso-22301-en.md` | en | 2 | 1 | 1 | 3 | 99 | 133 |
| 18 | `209 · ISO 27001 Internal Auditor Training · 0209-iso-27001-en.md` | en | 2 | 1 | 1 | 3 | 99 | 133 |
| 19 | `203 · ISO 13485 Internal Auditor Training · 0203-iso-13485-en.md` | en | 2 | 1 | 1 | 3 | 104 | 139 |
| 20 | `205 · ISO 15189 Internal Auditor Training · 0205-iso-15189-en.md` | en | 2 | 1 | 1 | 3 | 104 | 139 |
| 21 | `210 · ISO 45001 Internal Auditor Training · 0210-iso-45001-en.md` | en | 2 | 1 | 1 | 3 | 109 | 145 |
| 22 | `213 · ISO 14001 Migration Internal Auditor Training · 0213-migrasi-iso-14001-en.md` | en | 2 | 1 | 1 | 3 | 110 | 148 |
| 23 | `201 · FSSC 22000 Internal Auditor Training · 0201-fssc-22000-en.md` | en | 16 | 15 | 15 | 61 | 2215 | 2252 |
| 24 | `101 · Pelatihan Auditor Internal FSSC 22000 · pelatihan-auditor-internal-fssc-22000.md` | id | 16 | 15 | 15 | 61 | 2236 | 2274 |
| 25 | `100 · Pelatihan Auditor Internal cGMP · pelatihan-auditor-internal-cgmp.md` | id | 16 | 15 | 15 | 72 | 2640 | 2681 |
| 26 | `200 · cGMP Internal Auditor Training · 0200-cgmp-en.md` | en | 16 | 15 | 15 | 72 | 2906 | 2950 |

| 27 | `104 · Pelatihan Auditor Internal ISO 14001 · pelatihan-auditor-internal-iso-14001.md` | id | 17 | 16 | 16 | 66 | 2165 | 2207 |
| 28 | `204 · ISO 14001 Internal Auditor Training · 0204-iso-14001-en.md` | en | 17 | 16 | 16 | 66 | 2294 | 2340 |

## Sumber data

- `src/content/training/*.md`
- `src/content.config.ts` untuk tipe blok yang didukung
- `src/lib/content-validation.ts` untuk aturan turunan H1/H2/H3
- Hasil build di `dist/trainings/` dan `dist/en/trainings/` tidak dipakai sebagai dasar tabel ini, karena tabel mengukur isi frontmatter sumber
