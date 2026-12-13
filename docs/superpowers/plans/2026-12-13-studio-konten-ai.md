# Rizky Studio OS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Studio konten AI yang dijalankan dari iPad (Claude app → Code) untuk klien travel: brief → riset → naskah → carousel/poster PNG → video MP4 → QA halal, plus kit bisnis.

**Architecture:** Konten ditulis agen sebagai JSON; alat Node deterministik merender JSON + brand kit → HTML → PNG (Playwright). Video memakai komposisi HyperFrames (HTML → MP4). Agen & perintah slash di `.claude/` mengorkestrasi alurnya.

**Tech Stack:** Node 22 (ESM, `node:test`), Playwright (pre-installed, `require('playwright')`), HyperFrames CLI (plugin), FFmpeg.

**Spec:** `docs/superpowers/specs/2026-12-13-studio-konten-ai-design.md`

## Global Constraints
- Ukuran: carousel & poster feed **1080×1350**; story/poster vertikal & video **1080×1920**.
- Semua teks untuk pengguna dalam **Bahasa Indonesia**.
- Default musik video: **tanpa musik**.
- Output render ke `studio/output/` (di-.gitignore); jangan commit file biner hasil render.
- `index.html` (portofolio) tidak disentuh.
- Tanpa dependensi npm berbayar/ber-API-key.

## Review Focus
1. Teks panjang (judul > 60 karakter) di slide → harus tetap muat (font mengecil), tidak terpotong.
2. Brand slug tidak ada → pesan error jelas berisi daftar brand yang tersedia, exit code ≠ 0.
3. JSON konten tanpa `slides`/kosong → error jelas, bukan PNG kosong.
4. Karakter Arab/huruf khusus (ٱللَّٰه, é, emoji) → tampil, tidak jadi kotak.
5. Font Google gagal dimuat (jaringan) → fallback sans-serif, render tetap jadi.

---

### Task 1: Alat render carousel & poster
**Files:** Create `studio/tools/package.json`, `studio/tools/lib/brand.mjs`, `studio/tools/lib/render.mjs`, `studio/tools/build.mjs`, `studio/tools/test/build.test.mjs`, `studio/brands/_template/brand.json`, `studio/brands/contoh-travel-umroh/brand.json`, `.gitignore`.

**Interfaces — Produces:**
- `loadBrand(slug: string, root?: string) => Brand` — membaca `studio/brands/<slug>/brand.json`; error `Brand "<slug>" tidak ditemukan. Tersedia: a, b`.
- `buildHtml(content: Content, brand: Brand) => string` — `content = {type: "carousel"|"poster"|"story", slides:[{layout, kicker?, title, body?, points?, cta?, image?}]}`.
- `renderHtml(html: string, outDir: string, {width,height}) => Promise<string[]>` — screenshot tiap `.slide` → `slide-01.png…`.
- CLI: `node studio/tools/build.mjs <content.json> --brand <slug> [--out dir]` → mencetak path PNG.

- [ ] Tes: `loadBrand('tidak-ada')` throws containing `Tersedia:`; `buildHtml` with 3 slides contains 3 `class="slide"`; content without slides throws `slides`; render of 2-slide carousel → 2 PNG, each 1080×1350 (cek header PNG); story → 1080×1920; judul 120 karakter → elemen judul tidak overflow (`scrollHeight <= clientHeight`).
- [ ] Jalankan `node --test studio/tools/test` → FAIL.
- [ ] Implementasi; layout: `cover`, `points`, `text`, `quote`, `cta`; font auto-fit untuk judul.
- [ ] `node --test studio/tools/test` → PASS. Commit.

### Task 2: Template video HyperFrames
**Files:** `studio/templates/video/promo-vertikal/` (komposisi HyperFrames 1080×1920, 15 dtk, teks dari variabel), `studio/tools/video.md` (cara render).
- [ ] `npx hyperframes lint` & `check --json` lulus; `render --quality draft` → MP4 non-kosong; `ffprobe` 1080×1920, ±15 dtk. Commit (tanpa MP4).

### Task 3: Agen, perintah, CLAUDE.md
**Files:** `CLAUDE.md`, `.claude/agents/{produser,periset,penulis,desainer,sutradara-video,web-builder,qa-halal,bisnis}.md`, `.claude/commands/{produksi,riset,carousel,poster,video,proposal,klien-baru}.md`, `studio/brands/_template/brand.md`, `studio/brands/contoh-travel-umroh/brand.md`.
- [ ] Tiap agen punya frontmatter `name`, `description`, `tools`; tiap perintah merujuk alat Task 1/2. Cek: skrip validasi frontmatter (`node studio/tools/check-agents.mjs`) → semua OK. Commit.

### Task 4: Kit bisnis & panduan iPad
**Files:** `studio/bisnis/{paket-jasa,skrip-penawaran,rencana-30-hari,aturan-halal}.md`, `studio/ipad/{aplikasi,alur-harian}.md`, `README.md` (ringkas, menaut ke semuanya).
- [ ] Semua tautan relatif di README menuju file yang ada (cek dengan skrip). Commit.

### Task 5: Demo ujung-ke-ujung
- [ ] Jalankan `/produksi` untuk `contoh-travel-umroh` (promo umroh): riset → naskah → carousel 5 slide + poster + video 15 dtk → QA halal. Lihat PNG/frame secara visual, perbaiki cacat. Kirim hasil ke pengguna. Commit konten JSON & naskah (bukan biner).

### Task 6: Otomasi
- [ ] Usulkan setup script environment (install dependensi studio) via update_environment/create_environment.
- [ ] Tawarkan tugas terjadwal riset mingguan (Senin pagi WIB) ke pengguna.
- [ ] Push branch.
