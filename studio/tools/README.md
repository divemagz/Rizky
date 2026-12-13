# Alat Studio

Semua alat dijalankan dari root repo. Sekali per sesi baru: `(cd studio/tools && npm install)`.

| Perintah | Hasil |
|---|---|
| `node studio/tools/build.mjs <konten.json>` | Carousel / poster / story → PNG di `studio/output/<brand>/<nama>/` |
| `node studio/tools/video.mjs <video.json> [--quality draft\|looks\|delivery]` | Video vertikal 1080×1920 → MP4 (HyperFrames) |
| `cd studio/tools && npm test` | Tes alat |

## Format konten (carousel/poster/story)
```json
{ "brand": "contoh-travel-umroh", "type": "carousel",
  "slides": [
    { "layout": "cover",  "kicker": "Teks kecil / Arab", "title": "Judul **emas**", "body": "Sub-judul", "image": "foto.jpg" },
    { "layout": "points", "title": "Judul", "points": ["Poin 1", "Poin 2"] },
    { "layout": "text",   "title": "Judul", "body": "Paragraf" },
    { "layout": "quote",  "title": "Kutipan", "body": "— Sumber" },
    { "layout": "cta",    "title": "Ajakan", "body": "Detail", "cta": "Chat WhatsApp" } ] }
```
`type`: `carousel` (1080×1350, nomor halaman + "Geser →"), `poster` (1080×1350), `story` (1080×1920).
`**teks**` = sorotan warna brand. `image` = path lokal relatif ke file JSON (atau URL https).
Exit code 3 = ada teks yang terlalu panjang → persingkat.

## Format video
```json
{ "brand": "contoh-travel-umroh",
  "scenes": [ { "layout": "cover", "title": "Hook", "duration": 3.5, "image": "foto.jpg" }, ... ] }
```
Layout sama dengan carousel. `duration` dalam detik (default 3.5). Gambar wajib file lokal.
Default tanpa musik (sesuai aturan halal studio). Render ±3 detik per 1 detik video.
