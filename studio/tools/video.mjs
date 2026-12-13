#!/usr/bin/env node
// Pemakaian: node studio/tools/video.mjs <video.json> [--brand <slug>] [--out <folder>] [--quality draft|looks|delivery] [--no-render]
// Membuat proyek HyperFrames dari JSON + brand kit, mengecek, lalu merender MP4 vertikal 1080x1920.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, basename, join, resolve, isAbsolute, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { loadBrand } from './lib/brand.mjs';
import { buildVideoHtml } from './lib/video.mjs';

const HF = 'hyperframes@0.10.40';
const TOOLS = dirname(fileURLToPath(import.meta.url));
const STUDIO = resolve(TOOLS, '..');
const require = createRequire(import.meta.url);

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--no-render') out.noRender = true;
    else if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
    else out._.push(argv[i]);
  }
  return out;
}

async function main() {
  const a = args(process.argv.slice(2));
  const file = a._[0];
  if (!file) {
    console.error('Pemakaian: node studio/tools/video.mjs <video.json> [--brand <slug>] [--out <folder>] [--quality draft|looks|delivery] [--no-render]');
    process.exit(2);
  }
  if (!existsSync(file)) throw new Error(`File video tidak ada: ${file}`);
  const video = JSON.parse(readFileSync(file, 'utf8'));
  const slug = a.brand ?? video.brand;
  if (!slug) throw new Error('Sebutkan brand: --brand <slug> atau field "brand" di JSON.');
  const brand = loadBrand(slug);
  const name = basename(file, '.json');
  const proj = resolve(a.out ?? join(STUDIO, 'output', slug, basename(dirname(resolve(file))), `${name}-project`));
  mkdirSync(join(proj, 'assets', 'fonts'), { recursive: true });

  // Aset lokal: GSAP, font, gambar (disalin ke assets/ — HyperFrames tidak boleh fetch jaringan)
  let gsap;
  try {
    gsap = require.resolve('gsap/dist/gsap.min.js');
  } catch {
    throw new Error('GSAP belum terpasang. Jalankan: (cd studio/tools && npm install)');
  }
  copyFileSync(gsap, join(proj, 'assets', 'gsap.min.js'));
  const fontsDir = join(STUDIO, 'assets', 'fonts');
  for (const f of readdirSync(fontsDir).filter((f) => f.endsWith('.woff2'))) copyFileSync(join(fontsDir, f), join(proj, 'assets', 'fonts', f));
  (video.scenes ?? []).forEach((s, i) => {
    if (!s.image) return;
    if (/^https?:/.test(s.image)) throw new Error(`Scene ${i + 1}: gambar harus file lokal (unduh dulu), bukan URL.`);
    const p = isAbsolute(s.image) ? s.image : resolve(dirname(file), s.image);
    if (!existsSync(p)) throw new Error(`Gambar tidak ditemukan: ${p}`);
    const dest = `assets/img-${i + 1}${extname(p)}`;
    copyFileSync(p, join(proj, dest));
    s.image = dest;
  });

  const { html, duration } = buildVideoHtml(video, brand);
  writeFileSync(join(proj, 'index.html'), html);
  writeFileSync(join(proj, 'hyperframes.json'), JSON.stringify({ paths: { blocks: 'compositions', assets: 'assets' } }, null, 2));
  console.log(`Proyek video: ${proj} (${duration} detik)`);

  const run = (cmd) => execFileSync('npx', ['-y', HF, ...cmd], { cwd: proj, stdio: 'inherit' });
  run(['lint']);
  if (a.noRender) return;
  const out = join(proj, `${name}.mp4`);
  run(['render', '--quality', a.quality ?? 'looks', '-o', out]);
  if (!existsSync(out) || statSync(out).size === 0) throw new Error('Render gagal: file MP4 kosong.');
  console.log(out);
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
