# Desain: Rizky Studio OS — Mesin Konten AI dari iPad

Tanggal: 2026-12-13 · Status: disetujui untuk dijalankan ("Jalankan opsi satu, jadilah proaktif")

## 1. Maksud & alasan

Rizky (desainer grafis edukasi & visual strategist, 7+ tahun, 4.000+ proyek) ingin iPad-nya menjadi
**mesin penghasil uang yang halal**: memproduksi konten berkualitas dengan AI — riset, tulisan,
carousel, poster, gambar, video, web — dari hulu ke hilir, **tanpa laptop/desktop**.
Fokus klien pertama: **travel (umroh, haji, wisata halal)**.

## 2. Tujuan, bukan-tujuan, anti-tujuan

**Tujuan**
- Satu perintah dari iPad → paket konten jadi (naskah + carousel PNG + poster + video MP4) sesuai brand klien.
- Bisa melayani banyak klien: tiap klien punya brand kit sendiri.
- Otomatis berkala: riset & ide mingguan masuk tanpa diminta.
- Ada sisi bisnis: paket jasa, harga, skrip penawaran, proposal → konten berubah jadi pemasukan.
- Utamakan tools gratis; yang berbayar hanya langganan Claude yang sudah ada.

**Bukan tujuan (sekarang)**
- Mengendalikan aplikasi iPad (CapCut, Affinity) secara otomatis — tidak mungkin dari cloud.
- n8n / server sendiri. Google Opal menyusul sebagai produk untuk klien, bukan mesin inti.
- Posting otomatis ke Instagram/TikTok (fase berikutnya; butuh akun bisnis & izin API).

**Anti-tujuan (gagal walau "jalan")**
- Konten yang melanggar syariah atau menyesatkan: klaim palsu ("pasti berangkat", "termurah se-Indonesia"
  tanpa bukti), skema riba/cicilan berbunga, PPIU tanpa izin resmi, gambar yang tidak pantas.
- Konten generik ala AI yang tidak terlihat seperti karya Rizky.
- Sistem yang hanya bisa dipakai jika Rizky membaca kode.

## 3. Batasan

- Tidak ada komputer pribadi. Semua kerja berat di **sesi cloud Claude Code** (Linux, Node 22, FFmpeg,
  Chromium/Playwright) yang dibuka dari **aplikasi Claude di iPad → Code → repo `Rizky`**.
- Sesi cloud bersifat sementara: yang perlu disimpan harus di-commit ke GitHub atau dikirim ke Drive/iPad.
- Jaringan cloud dibatasi (allowlist). Situs footage gratis (Pexels/Pixabay) perlu diizinkan dulu.
- File besar (video, PNG) **tidak** disimpan di git; dikirim ke iPad dan diarsipkan di Google Drive.
- Repo `Rizky` juga berisi website portofolio (`index.html`) yang tidak boleh terganggu.

## 4. Pendekatan yang dipertimbangkan

| Opsi | Inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A. Studio Claude di cloud** | Agen + skill + brand kit di GitHub; render HTML→PNG/MP4 di cloud; tugas terjadwal | Hulu-ke-hilir, gratis di luar langganan Claude, memakai plugin & konektor yang sudah ada | Gambar AI generatif tetap butuh kredit; setup awal teknis | **Dipilih** |
| B. Google Opal | Mini-app no-code di browser | Gratis, mudah | Dangkal, tak bisa render video, tak kenal brand kit | Fase lanjut: produk untuk klien |
| C. n8n | Hub otomasi | Fleksibel | Butuh server menyala terus; AI-nya butuh API key berbayar; tumpang-tindih dengan tugas terjadwal Claude | Dilewati |

## 5. Arsitektur (yang diputuskan)

```
iPad (Claude app → Code)          Cloud session (repo Rizky)                      Keluar
────────────────────────          ─────────────────────────────────────────       ─────────────────
"/produksi umroh-x promo          Produser (orkestrator)                          PNG carousel/poster
 ramadhan"                ──►       ├─ Periset      → riset.md                ──►  MP4 video
                                    ├─ Penulis      → naskah.md                    landing page (Vercel)
                                    ├─ Desainer     → HTML → PNG (Playwright)      → dikirim ke iPad
                                    ├─ Sutradara    → HyperFrames → MP4            → arsip Google Drive
                                    ├─ Web builder  → HTML → Vercel                → catatan di Notion
                                    └─ QA Halal     → cek syariah, fakta, spek
Tugas terjadwal (Senin pagi) ──►  Riset tren & ide mingguan → Notion/Drive
```

### 5.1 Struktur repo
```
CLAUDE.md                    # otak studio: aturan, alur, cara pakai dari iPad
.claude/agents/              # 8 agen (subagent) berbahasa Indonesia
.claude/commands/            # perintah slash: /produksi /carousel /poster /video /riset /proposal /klien-baru
studio/
  brands/<slug>/brand.md     # brand kit per klien (warna, font, nada, aturan syariah, kontak)
  brands/_template/          # template brand kit
  templates/carousel/        # template HTML carousel 1080×1350
  templates/poster/          # template HTML poster 1080×1350 & 1080×1920
  templates/video/           # komposisi HyperFrames 1080×1920
  tools/render-html.mjs      # HTML → PNG (Playwright) — gratis
  tools/package.json
  bisnis/                    # paket jasa, harga, skrip DM/WA, proposal, rencana 30 hari
  ipad/                      # daftar aplikasi iPad gratis & alur kerja harian
  output/                    # hasil render (di-.gitignore)
```

### 5.2 Agen
1. **produser** — kepala studio/chief of staff: terima brief, tentukan deliverable, delegasikan, rangkum.
2. **periset** — tren, kompetitor, fakta (regulasi umroh, musim, harga pasar), dengan sumber.
3. **penulis** — hook, caption, teks carousel, naskah video, artikel; Bahasa Indonesia, gaya brand klien.
4. **desainer** — carousel & poster dari template HTML → PNG.
5. **sutradara-video** — video vertikal via HyperFrames (gratis, render lokal di cloud).
6. **web-builder** — landing page promo paket travel; deploy ke Vercel (konektor tersedia).
7. **qa-halal** — gerbang terakhir: syariah, kejujuran klaim, legalitas PPIU, ejaan, spek platform.
8. **bisnis** — paket & harga jasa, skrip penawaran, proposal, follow-up; mengubah portofolio jadi klien.

### 5.3 Aturan halal (dipegang qa-halal & semua agen)
- Tidak ada klaim palsu/berlebihan; harga & fasilitas harus sesuai data klien.
- Tidak mempromosikan cicilan/pembiayaan berbunga (riba); "tabungan umroh" hanya jika akadnya syariah (dicatat di brand kit).
- Wajib cantumkan izin PPIU/PIHK klien bila tersedia; tolak klien tanpa izin untuk iklan umroh/haji.
- Visual sopan: tidak menampilkan aurat, tidak menggambarkan sosok nabi/sahabat, hati-hati penggunaan ayat (tulis rujukan surah:ayat dan cek teks).
- Musik: diatur per brand (`tanpa musik` / `nasyid` / `instrumental`); default **tanpa musik** (voice-over/SFX alami).
- Penghasilan studio dari jasa & produk digital yang jelas akadnya (jual-beli/ijarah).

## 6. Yang diserahkan ke builder (keputusanku, bisa dikoreksi)
- Mesin video utama: **HyperFrames** (HTML → MP4, sudah terpasang sebagai plugin, mendukung batch render per klien).
  Remotion & OpenMontage menyusul di fase 2.
- Render gambar: **Playwright** (sudah tersedia di cloud) — gratis tanpa kredit.
- Font: Plus Jakarta Sans & Outfit (sesuai portofolio) via Google Fonts, bisa diganti per brand.
- Brand kit contoh: klien fiktif `contoh-travel-umroh` sebagai demo, sampai Rizky mengisi data klien nyata.
- Penyimpanan hasil: `studio/output/` (diabaikan git) + kirim ke iPad; arsip Drive bila diminta.

## 7. Fase
1. **Fondasi** (sesi ini): CLAUDE.md, agen, perintah, brand kit template + contoh, template carousel & poster,
   alat render, panduan iPad, kit bisnis, demo end-to-end (carousel + poster + video untuk klien contoh).
2. **Otomasi**: tugas terjadwal riset mingguan; setup script environment (npm install otomatis).
3. **Perluasan**: OpenMontage + izin Pexels/Pixabay; Opal mini-app untuk klien; posting terjadwal.
