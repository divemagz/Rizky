#!/usr/bin/env node
// Validasi struktur studio: frontmatter agen & perintah, tautan relatif di README/CLAUDE, brand kit.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrand, listBrands } from './lib/brand.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const errors = [];
const fm = (file) => {
  const m = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  return m ? Object.fromEntries(m[1].split('\n').map((l) => l.split(/:\s(.*)/s)).filter((p) => p.length > 1)) : null;
};

for (const f of readdirSync(join(ROOT, '.claude/agents'))) {
  const meta = fm(join(ROOT, '.claude/agents', f));
  if (!meta?.name || !meta?.description) errors.push(`agen ${f}: butuh name & description`);
  else if (meta.name !== f.replace(/\.md$/, '')) errors.push(`agen ${f}: name "${meta.name}" ≠ nama file`);
}
for (const f of readdirSync(join(ROOT, '.claude/commands'))) {
  const meta = fm(join(ROOT, '.claude/commands', f));
  if (!meta?.description) errors.push(`perintah ${f}: butuh description`);
}
for (const doc of ['README.md', 'CLAUDE.md', 'studio/ipad/alur-harian.md', 'studio/bisnis/rencana-30-hari.md']) {
  const p = join(ROOT, doc);
  if (!existsSync(p)) continue;
  for (const [, link] of readFileSync(p, 'utf8').matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g)) {
    if (!existsSync(resolve(dirname(p), link.split('#')[0]))) errors.push(`${doc}: tautan rusak → ${link}`);
  }
}
for (const slug of listBrands()) {
  try { loadBrand(slug); } catch (e) { errors.push(e.message); }
  if (!existsSync(join(ROOT, 'studio/brands', slug, 'brand.md'))) errors.push(`brand ${slug}: brand.md belum ada`);
}
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log('✓ Struktur studio valid');
