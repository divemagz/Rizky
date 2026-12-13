#!/usr/bin/env node
// Pemakaian: node studio/tools/build.mjs <konten.json> [--brand <slug>] [--out <folder>]
// Membaca konten JSON + brand kit, lalu merender tiap slide menjadi PNG.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, basename, join, resolve, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBrand } from './lib/brand.mjs';
import { buildHtml, SIZES } from './lib/html.mjs';
import { renderHtml } from './lib/render.mjs';

const STUDIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
    else out._.push(argv[i]);
  }
  return out;
}

async function main() {
  const a = args(process.argv.slice(2));
  const file = a._[0];
  if (!file) {
    console.error('Pemakaian: node studio/tools/build.mjs <konten.json> [--brand <slug>] [--out <folder>]');
    process.exit(2);
  }
  if (!existsSync(file)) throw new Error(`File konten tidak ada: ${file}`);
  const content = JSON.parse(readFileSync(file, 'utf8'));
  const slug = a.brand ?? content.brand;
  if (!slug) throw new Error('Sebutkan brand: --brand <slug> atau field "brand" di konten JSON.');
  const brand = loadBrand(slug);
  // Gambar lokal relatif terhadap file konten -> file:// URL
  for (const s of content.slides ?? []) {
    if (s.image && !/^(https?|file|data):/.test(s.image)) {
      const p = isAbsolute(s.image) ? s.image : resolve(dirname(file), s.image);
      if (!existsSync(p)) throw new Error(`Gambar tidak ditemukan: ${p}`);
      s.image = pathToFileURL(p).href;
    }
  }
  const type = content.type ?? 'carousel';
  const outDir = a.out ?? join(STUDIO, 'output', slug, basename(dirname(resolve(file))), basename(file, '.json'));
  const html = buildHtml(content, brand);
  const { files, overflow } = await renderHtml(html, outDir, SIZES[type]);
  files.forEach((f) => console.log(f));
  if (overflow.length) {
    console.warn(`PERINGATAN: teks terlalu panjang di slide ${overflow.map((i) => i + 1).join(', ')} — persingkat teksnya.`);
    process.exitCode = 3;
  }
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
