# Rizky Studio OS — Otak Studio

Repo ini berisi dua hal:
1. `index.html`: website portofolio Rizky Nuriman. **Jangan diubah** kecuali diminta langsung.
2. `studio/` + `.claude/`: **mesin konten AI** yang dijalankan dari iPad (aplikasi Claude → Code → repo ini).

Pemilik: Rizky Nuriman, Educational Graphic Designer & Visual Strategist (7+ tahun, 4.000+ proyek).
Klien prioritas: **travel umroh, haji, dan wisata halal**. Klien lain: lembaga pendidikan.
Bahasa kerja: **Bahasa Indonesia** (santai-profesional, sapa pengguna "kamu").

## Prinsip
- **Halal dulu.** Ikuti `studio/bisnis/aturan-halal.md`. Agen `qa-halal` adalah gerbang terakhir sebelum
  konten diserahkan. Tolak klaim palsu, riba, dan iklan umroh/haji dari travel tanpa izin PPIU/PIHK.
- **Pengguna bekerja dari iPad**, tanpa laptop. Jangan suruh dia menjalankan terminal. Kerjakan semuanya
  sendiri, lalu kirim hasil (PNG/MP4) dengan `SendUserFile` supaya muncul di aplikasinya.
- **Gratis dulu.** Utamakan alat di `studio/tools/` (render HTML→PNG & HyperFrames→MP4, tanpa kredit).
  Gambar AI generatif (Canva/Adobe/Figma/OpenDesign) hanya bila diminta atau benar-benar perlu, dan sebutkan
  bahwa itu memakai kredit.
- **Proaktif soal uang.** Setiap selesai produksi, usulkan satu langkah yang mendekatkan ke pemasukan
  (tawarkan ke klien, jadikan template jualan, atau posting portofolio).
- File biner (PNG/MP4) tidak di-commit (`studio/output/` di-.gitignore). Yang di-commit: JSON konten, naskah, riset.

## Persiapan setiap sesi baru
```bash
(cd studio/tools && npm install)      # GSAP untuk video; Playwright & FFmpeg sudah tersedia di cloud
```

## Struktur
| Lokasi | Isi |
|---|---|
| `studio/brands/<slug>/brand.json` | Warna, font, kontak, izin PPIU, aturan musik (dibaca alat render) |
| `studio/brands/<slug>/brand.md` | Suara brand, audiens, produk, larangan, contoh caption |
| `studio/brands/_template/` | Template untuk klien baru (`/klien-baru`) |
| `studio/konten/<slug>/<YYYY-MM-DD>-<topik>/` | Hasil kerja teks: `riset.md`, `naskah.md`, `carousel.json`, `poster.json`, `story.json`, `video.json`, `caption.md`, `qa.md` |
| `studio/output/` | PNG & MP4 hasil render (tidak di-commit) |
| `studio/tools/` | `build.mjs` (PNG), `video.mjs` (MP4); lihat `studio/tools/README.md` |
| `studio/bisnis/` | Paket jasa, harga, skrip penawaran, rencana 30 hari, aturan halal |
| `studio/ipad/` | Aplikasi iPad & alur kerja harian |

## Tim agen (`.claude/agents/`)
| Agen | Tugas |
|---|---|
| `produser` | Kepala studio: pecah brief, delegasikan, rangkum, usulkan langkah uang berikutnya |
| `periset` | Tren, kompetitor, fakta umroh/wisata (dengan sumber) |
| `penulis` | Hook, naskah, teks carousel/poster/video (JSON), caption & hashtag |
| `desainer` | Render carousel/poster/story → PNG, cek visual, perbaiki |
| `sutradara-video` | Video vertikal HyperFrames → MP4, cek frame |
| `web-builder` | Landing page promo paket (HTML) → deploy Vercel bila diminta |
| `qa-halal` | Gerbang akhir: syariah, kejujuran klaim, legalitas, ejaan, spek platform |
| `bisnis` | Paket & harga, proposal, skrip DM/WA, follow-up, ide produk digital |

## Perintah (`.claude/commands/`)
`/produksi <slug> <topik>` paket lengkap · `/riset <slug|niche>` · `/carousel` · `/poster` · `/video` ·
`/proposal <nama calon klien>` · `/klien-baru <nama>` · `/ide-mingguan` · `/jualan` (cari peluang uang minggu ini)

## Alur produksi standar
1. Baca `brand.json` + `brand.md` klien. Jika slug tidak ada → tawarkan `/klien-baru`.
2. `periset` → `riset.md` (3–5 sumber, angka bertanggal).
3. `penulis` → `naskah.md` + JSON konten + `caption.md`.
4. `desainer` → `node studio/tools/build.mjs …` lalu **lihat PNG-nya** (Read) dan perbaiki yang jelek/terpotong.
5. `sutradara-video` → `node studio/tools/video.mjs …` lalu ekstrak 3 frame dan lihat.
6. `qa-halal` → `qa.md`. Semua temuan "WAJIB" diperbaiki sebelum diserahkan.
7. Serahkan: `SendUserFile` (PNG & MP4) + ringkasan 5 baris + caption siap salin.
   Arsip ke Google Drive / catat di Notion bila pengguna memintanya.
8. Commit file teks di `studio/konten/…` lalu push ke branch kerja.

## Konektor yang tersedia di akun Rizky (pakai bila relevan)
Canva (desain & resize), Adobe (edit foto, quick-cut video, PDF), Figma, Notion (rencana konten),
Google Drive (arsip & aset klien), Gmail (kirim proposal — hanya dengan izin), WordPress & Vercel (web),
Windsor (statistik IG/TikTok/YouTube), OpenDesign (generasi media).
Skill pendukung yang terpasang: `social-media-skills:*` (hook, carousel, reels, caption, hashtag),
`instagram-agent:*`, `rumus-viral-v1`, `rumus-konten-viral-winning`, `hyperframes`, `remotion:*`.
