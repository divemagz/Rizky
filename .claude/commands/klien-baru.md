---
description: Daftarkan klien baru (buat brand kit dari template)
argument-hint: <nama klien> [akun IG / info]
---
Buat brand kit untuk: **$ARGUMENTS**
1. Slug = nama klien huruf kecil dengan tanda hubung. Salin `studio/brands/_template/` → `studio/brands/<slug>/`.
2. Isi `brand.json` & `brand.md` dari info yang diberikan (warna logo, akun IG, nomor WA, izin PPIU).
   Jika pengguna memberi tautan Canva/Drive/foto logo, ambil warnanya dari sana.
3. Yang belum diketahui → `[ISI: …]`, lalu tanyakan dalam satu pesan singkat (maks 5 pertanyaan).
4. Validasi: `node -e "import('./studio/tools/lib/brand.mjs').then(m=>console.log(m.loadBrand('<slug>')))"`.
5. Render 1 poster perkenalan sebagai cek tampilan, kirim ke pengguna, commit.
