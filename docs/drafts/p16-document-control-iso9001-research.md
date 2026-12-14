# P16 — Catatan Riset dan Pemeriksaan Teknis

**Topik:** Document Control Procedure ISO 9001  
**Tanggal riset:** 14 Desember 2026  
**Status:** Draft editorial ID/EN; belum siap dipublikasikan sampai validasi schema YAML dan pemeriksaan teknis standar selesai.

## Temuan terverifikasi

1. ISO 9001:2026 adalah edisi keenam, diterbitkan pada 16 September 2026. Halaman resmi ISO menyatakan ISO 9001:2015 dan ISO 9001:2015/Amd 1:2024 telah ditarik dan digantikan oleh edisi 2026.
2. ISO 10013:2021 berjudul *Quality management systems — Guidance for documented information*. ISO menjelaskan bahwa dokumen ini memberi panduan untuk pengembangan dan pemeliharaan informasi terdokumentasi yang diperlukan bagi QMS yang efektif dan disesuaikan dengan kebutuhan organisasi.
3. Materi publik tentang edisi 2026 menunjukkan topik documented information tetap menjadi bagian persyaratan. Artikel menghindari kutipan teks klausul dan pemetaan subklausul rinci karena salinan resmi penuh ISO 9001:2026 perlu diperiksa sebelum publikasi.
4. Artikel membedakan informasi yang dipelihara untuk mendukung operasi proses dari rekaman yang disimpan sebagai bukti. Istilah dokumen/rekaman dipakai sebagai penjelasan praktik, bukan untuk mengubah cakupan istilah documented information.
5. ISO 9001 mensyaratkan pengendalian informasi terdokumentasi, tetapi artikel tidak menyatakan bahwa setiap organisasi wajib mempunyai satu prosedur tertulis dengan nama persis Document Control Procedure. Bentuk kontrol disesuaikan dengan konteks dan kebutuhan organisasi.

## Batasan editorial dan teknis

- Jangan menyalin teks standar ISO yang berhak cipta.
- Jangan menyatakan contoh kode dokumen, format master register, atau masa retensi sebagai ketentuan ISO.
- Jangan menetapkan satu masa retensi universal untuk semua rekaman.
- Jangan menganggap backup otomatis membuktikan pemulihan berhasil.
- Jangan menyamakan setiap daftar tahapan proses dengan Schema.org HowTo; howto hanya dipakai untuk instruksi yang benar-benar dapat diikuti.
- Draft YAML menggunakan typed blocks konseptual dari `docs/content-data-architecture-plan.md`. Implementasi schema/renderer YAML belum menjadi arsitektur aktif; jangan menaruhnya di collection publik sebelum migrasi authoring disetujui dan validator tersedia.
- Nama featured image merupakan placeholder. Asset WebP harus dibuat dan diverifikasi sebelum publikasi.
- Terjemahan EN dan ID harus ditinjau untuk kesetaraan teknis sebelum publikasi.

## Sumber primer

- ISO, ISO 9001:2026 — Quality management systems — Requirements: https://www.iso.org/standard/9001
- ISO/TC 176, ISO 9001:2026 standard reference: https://committee.iso.org/standard/9001
- ISO, ISO 10013:2021 — Guidance for documented information: https://www.iso.org/standard/10013

## Sumber sekunder untuk konteks transisi (bukan pengganti standar)

- International Accreditation Forum, ISO 9001:2026 Transition, technical report: https://sys.global-aci.org/uploads/documents/TECH-3-TR_2029-09-30_%28M%29_ISO_9001_2026_Transition_v1_01.pdf
- NQA, ISO 9001:2026 Gap Guide: https://www.nqa.com/getmedia/f5772aee-1070-4a9a-a5b4-3eeaa8a484b8/2026wk42-NQA-ISO-9001-2026-Gap-Guide-A4_2.pdf

## Pemeriksaan sebelum publikasi

1. Verifikasi redaksi Klausul 7.5 dan seluruh rujukan terkait pada salinan resmi ISO 9001:2026.
2. Konfirmasi bahwa block types `paragraph`, `heading`, `table`, `list`, `callout`, `howto`, dan `definedTerm` telah tersedia dalam schema dan renderer produksi.
3. Tambahkan metadata collection yang diwajibkan (ID numerik artikel, tanggal publikasi, kategori aktif, dan relasi eksplisit jika relevan) saat migrasi ke collection.
4. Buat dua featured image unik dalam format WebP, pastikan file tersedia, dimensi sesuai, dan alt text sesuai aturan editorial.
5. Jalankan validasi YAML, validasi konten bilingual, heading hierarchy, link audit, schema/JSON-LD, dan build.
6. Periksa kategori canonical, URL final, internal links, dan translation pairing sebelum publikasi.
