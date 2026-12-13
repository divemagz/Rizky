---
description: Produksi paket konten lengkap (riset → naskah → carousel, poster, story, video → QA halal) untuk satu klien
argument-hint: <slug-klien> <topik/brief>
---
Jalankan alur produksi standar di `CLAUDE.md` untuk: **$ARGUMENTS**

1. Kata pertama = slug klien (folder di `studio/brands/`). Jika tidak ada, sebutkan daftar brand yang ada dan tawarkan `/klien-baru`.
2. Buat folder `studio/konten/<slug>/<YYYY-MM-DD>-<topik-singkat>/`.
3. Delegasikan ke agen `produser`, yang memakai periset → penulis → desainer & sutradara-video → qa-halal.
   Default deliverable (kecuali brief menyebut lain): carousel 6 slide, 1 poster, 1 story, video 15–20 detik, caption.
4. Kirim semua PNG & MP4 dengan SendUserFile, lalu tulis ringkasan: hasil, caption siap salin,
   yang perlu dikonfirmasi ke klien, dan langkah uang berikutnya.
5. Commit file teks di folder konten dan push ke branch kerja.
