import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrand } from '../lib/brand.mjs';
import { buildVideoHtml } from '../lib/video.mjs';

const brand = loadBrand('contoh-travel-umroh', join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'brands'));

test('buildVideoHtml: durasi total = jumlah durasi scene, 1080x1920', () => {
  const { html, duration } = buildVideoHtml({ scenes: [
    { layout: 'cover', title: 'A', duration: 3 },
    { layout: 'points', title: 'B', points: ['x'], duration: 4 },
    { layout: 'cta', title: 'C', cta: 'Chat' },
  ] }, brand);
  assert.equal(duration, 3 + 4 + 3.5);
  assert.match(html, /data-duration="10.5"/);
  assert.match(html, /data-width="1080"/);
  assert.match(html, /data-height="1920"/);
  assert.equal((html.match(/class="scene clip"/g) || []).length, 3);
});

test('buildVideoHtml: scene kedua mulai saat scene pertama selesai', () => {
  const { html } = buildVideoHtml({ scenes: [{ layout: 'cover', title: 'A', duration: 3 }, { layout: 'text', title: 'B' }] }, brand);
  assert.match(html, /id="s2"[^>]*data-start="3"/);
});

test('buildVideoHtml: tanpa scenes -> error', () => {
  assert.throws(() => buildVideoHtml({}, brand), /scenes/);
});

test('buildVideoHtml: aman dari HTML injection & tanpa CDN', () => {
  const { html } = buildVideoHtml({ scenes: [{ layout: 'text', title: '<img src=x onerror=alert(1)>' }] }, brand);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!/cdn\.|fonts\.googleapis/.test(html));
});
