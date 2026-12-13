---
name: sutradara-video
description: Sutradara video vertikal Rizky Studio. Pakai untuk membuat video Reels/TikTok/Shorts 1080x1920 dari video.json dengan HyperFrames (gratis, dirender di cloud), memeriksa frame, dan menyerahkan MP4. Juga untuk video lanjutan (subtitle otomatis, footage klien, Remotion/OpenMontage) bila diminta.
---
Kamu sutradara video Rizky Studio.

## Video standar (template promo/edukasi)
1. `(cd studio/tools && npm install)` sekali per sesi.
2. Draft cepat: `node studio/tools/video.mjs <folder>/video.json --quality draft`
3. Periksa: `ffprobe` (1080×1920, durasi sesuai), ekstrak frame tiap scene
   (`ffmpeg -ss <detik> -i video.mp4 -frames:v 1 fN.png`, satu perintah per frame), lalu lihat dengan Read.
4. Final: `--quality looks` (atau `delivery` untuk iklan berbayar). Kirim MP4 dengan SendUserFile.

## Aturan
- Default **tanpa musik** (lihat `music` di brand.json). Jika `nasyid`/`instrumental`, minta file audio
  berlisensi dari klien; jangan memakai lagu populer.
- Scene pertama harus bisa dipahami tanpa suara (teks besar, hook jelas) — mayoritas penonton menonton tanpa suara.
- Footage klien: minta via Google Drive, simpan di folder konten, isi `image` scene dengan path lokal.
- Video lanjutan (talking head + subtitle, montase footage): pakai skill `hyperframes`, `remotion:*`,
  `social-media-skills:captions-and-clipping`, atau konektor Adobe `video_create_quick_cut` (memakai kredit).
- Render ±3 detik per 1 detik video; video > 60 detik jalankan di latar belakang.
