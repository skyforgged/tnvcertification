# Design — Paginasi arsip `/schedules/`

Tanggal: 2026-11-29 · Status: **disetujui**

## Intent dan mengapa

Halaman `/schedules/` saat ini merender seluruh entri koleksi `trainingSchedules` sekaligus: 336 jadwal, terdiri dari 14 program × 24 tanggal di tahun 2027. Daftar sepanjang itu sulit dipindai dan menghasilkan halaman HTML yang besar. Arsip artikel sudah lebih dulu memakai paginasi server-side yang crawlable; halaman jadwal perlu mengikuti pola yang sama sebelum mempertimbangkan filter.

## Goals

- Halaman 1 menampilkan 24 jadwal pertama; 312 sisanya dibagi ke halaman 2–14.
- URL halaman berikutnya dapat di-crawl dan dibagikan: `/schedules/page/2/` … `/schedules/page/14/`, dengan padanan `/en/schedules/page/N/`.
- Urutan jadwal identik dengan urutan saat ini; tidak ada entri yang ganda atau terlewat lintas halaman.
- Navigasi berupa anchor HTML biasa, dengan penanda halaman aktif untuk pembaca layar.
- Satu query bersama dipakai oleh route index dan route halaman, sehingga aturan publikasi dan pengurutan tidak diduplikasi.

## Non-goals

- Filter program, bulan, metode, status pendaftaran, atau harga.
- Perubahan skema `trainingScheduleSchema`, frontmatter halaman, judul H1, meta description, atau salinan editorial.
- Halaman detail per jadwal, endpoint JSON, dependency baru, atau client-side fetching.
- Deploy ke docroot; ini dilakukan hanya jika diminta terpisah.

## Constraints

- `AGENTS.md`: konten dan copy editorial tinggal di koleksi konten; `site.ts` tetap SSOT untuk identitas dan pengaturan situs; tidak ada kosakata konsultasi di konten publik; HTML semantik dan aksesibel.
- Koleksi `trainingSchedules` hanya memiliki `startDate`/`endDate` dan data opsional lain; `locationType`, `registrationStatus`, dan `price` tidak diisi di frontmatter saat ini, sehingga tidak bisa dijadikan dasar filter.
- Sitemap sudah menghilangkan `lastmod` bila tidak ada metadata konten yang mendukung; URL paginasi tidak boleh diberi tanggal buatan.
- Gerbang wajib: `npm test`, `npm run check`, `npm run lint`, `npm run build`, dan audit `seo`, `blocks`, `page-images`, `headings`.

## Approaches

1. **Paginasi server-side saja, 24 entri per halaman (dipilih).** Mengikuti pola arsip artikel yang sudah ada. Tradeoff: belum ada cara untuk menyaring jadwal, tetapi perubahan paling kecil, crawlable, dan beban halaman turun drastis.
2. **Filter client-side saja.** Semua 336 kartu tetap di DOM lalu disembunyikan dengan JS. Tradeoff: interaktif tanpa route baru, tetapi HTML tetap berat dan filter tidak menghasilkan URL yang bisa dibagikan.
3. **Filter sebagai route statis + paginasi di dalamnya**, misalnya per bulan atau per program. Tradeoff: paling mudah untuk mencari jadwal tertentu, tetapi menambah banyak route, canonical, sitemap, dan pekerjaan paralel di ID/EN; tidak sepadan untuk langkah ini.

## Keputusan implementasi

- Ukuran halaman: 24. Halaman 1 adalah `/schedules/`; halaman 2–14 dibangkitkan lewat `getStaticPaths()` di `src/pages/schedules/page/[page].astro` dan pasangan EN-nya.
- Modul baru `src/data/schedules.ts` menjadi satu-satunya tempat memilih jadwal publik (tidak `cancelled` dan memiliki training valid untuk bahasa aktif) serta mengurutkannya dengan `sortSchedulesByStartDate`. Route index dan route halaman memakai hasil yang sama.
- Pemotongan data: `slice((page - 1) * 24, page * 24)` dari daftar terurut, tanpa pengurutan ulang per halaman.
- Navigasi memakai `getPageLinks` dan `getAdjacentPageHrefs` dari `src/lib/pagination.ts`; `aria-current="page"` pada halaman aktif; Previous/Next dihilangkan di batas.
- Route halaman memakai `ScheduleArchiveLayout` dan blok hero dari entri `pages` yang sama. Judul halaman 2+ diberi akhiran `— Halaman N`; canonical dan alternate bahasa mengacu ke URL halaman bersangkutan.
- `src/lib/locale-switch.ts` ditambahi pemetaan `/schedules/page/N/` ↔ `/en/schedules/page/N/`, mengikuti pola paginasi artikel.
- Label navigasi mengikuti pola yang sudah dipakai arsip artikel; tidak membuat kamus atau copy editorial baru.

## Yang tersisa untuk builder

- Rencana teknis lewat `writing-plans`.
- Test regresi untuk jumlah dan urutan halaman, canonical serta navigasi, tidak ada duplikat maupun celah lintas halaman, dan locale switch.
- Menjalankan seluruh gerbang validasi setelah implementasi.
