---
description: Siapkan studio di sesi cloud baru (pasang dependensi & cek semua alat)
---
1. `(cd studio/tools && npm install --no-audit --no-fund)`
2. `node studio/tools/check-repo.mjs` dan `(cd studio/tools && npm test)`
3. Laporkan dalam 3 baris: siap/tidak, brand yang tersedia (`ls studio/brands`), dan saran perintah pertama
   (biasanya `/jualan` atau `/produksi`).
