import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrand } from '../lib/brand.mjs';
import { buildHtml } from '../lib/html.mjs';
import { renderHtml } from '../lib/render.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const brandsRoot = join(here, '..', '..', 'brands');

function pngSize(file) {
  const b = readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
const tmp = () => mkdtempSync(join(tmpdir(), 'studio-test-'));

test('loadBrand: brand tidak ada -> error berisi daftar brand', () => {
  assert.throws(() => loadBrand('tidak-ada', brandsRoot), /Tersedia:.*contoh-travel-umroh/);
});

test('loadBrand: brand contoh terbaca lengkap', () => {
  const b = loadBrand('contoh-travel-umroh', brandsRoot);
  assert.equal(b.slug, 'contoh-travel-umroh');
  assert.ok(b.colors.primary && b.fonts.heading && b.handle);
});

test('loadBrand: brand.json tanpa colors -> error jelas', () => {
  const root = tmp();
  mkdirSync(join(root, 'rusak'));
  writeFileSync(join(root, 'rusak', 'brand.json'), JSON.stringify({ name: 'Rusak' }));
  assert.throws(() => loadBrand('rusak', root), /colors/);
});

test('buildHtml: 3 slide -> 3 elemen .slide', () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  const html = buildHtml({ type: 'carousel', slides: [
    { layout: 'cover', title: 'A' }, { layout: 'points', title: 'B', points: ['x', 'y'] }, { layout: 'cta', title: 'C', cta: 'Daftar' },
  ] }, brand);
  assert.equal((html.match(/class="slide /g) || []).length, 3);
});

test('buildHtml: tanpa slides -> error', () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  assert.throws(() => buildHtml({ type: 'carousel' }, brand), /slides/);
  assert.throws(() => buildHtml({ type: 'carousel', slides: [] }, brand), /slides/);
});

test('buildHtml: layout tak dikenal -> error menyebut layout yang valid', () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  assert.throws(() => buildHtml({ type: 'carousel', slides: [{ layout: 'aneh', title: 'x' }] }, brand), /cover/);
});

test('buildHtml: teks di-escape (tidak menyuntik HTML)', () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  const html = buildHtml({ type: 'carousel', slides: [{ layout: 'text', title: '<script>x</script>' }] }, brand);
  assert.ok(!html.includes('<script>x</script>'));
});

test('renderHtml: carousel 2 slide -> 2 PNG 1080x1350, teks panjang & Arab muat', async () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  const longTitle = 'Umroh Akhir Tahun Bersama Keluarga dengan Pembimbing Bersertifikat dan Hotel Dekat Masjidil Haram 2027';
  const html = buildHtml({ type: 'carousel', slides: [
    { layout: 'cover', kicker: 'لَبَّيْكَ اللّٰهُمَّ لَبَّيْكَ', title: longTitle, body: 'Kuota terbatas ✈️ é' },
    { layout: 'points', title: 'Fasilitas', points: ['Hotel bintang 5', 'Muthawwif berpengalaman', 'Visa & asuransi'] },
  ] }, brand);
  const out = tmp();
  const { files, overflow } = await renderHtml(html, out, { width: 1080, height: 1350 });
  assert.equal(files.length, 2);
  for (const f of files) assert.deepEqual(pngSize(f), { width: 1080, height: 1350 });
  assert.deepEqual(overflow, []);
});

test('renderHtml: story -> 1080x1920', async () => {
  const brand = loadBrand('contoh-travel-umroh', brandsRoot);
  const html = buildHtml({ type: 'story', slides: [{ layout: 'cta', title: 'Daftar sekarang', cta: 'Chat WA' }] }, brand);
  const { files } = await renderHtml(html, tmp(), { width: 1080, height: 1920 });
  assert.deepEqual(pngSize(files[0]), { width: 1080, height: 1920 });
});
