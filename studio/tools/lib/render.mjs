import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);

// Kecilkan font elemen [data-fit] sampai .content muat; kembalikan indeks slide yang tetap meluap.
function fitInPage() {
  const overflow = [];
  document.querySelectorAll('.slide').forEach((slide, i) => {
    const box = slide.querySelector('.content');
    const els = [...box.querySelectorAll('[data-fit]')];
    const base = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
    let scale = 1;
    while (box.scrollHeight > box.clientHeight + 1 && scale > 0.45) {
      scale -= 0.04;
      els.forEach((el, k) => (el.style.fontSize = `${base[k] * scale}px`));
    }
    if (box.scrollHeight > box.clientHeight + 1) overflow.push(i);
  });
  return overflow;
}

/** Render setiap .slide dalam html menjadi PNG: slide-01.png, slide-02.png, ... */
export async function renderHtml(html, outDir, { width, height }) {
  const { chromium } = require('playwright');
  mkdirSync(outDir, { recursive: true });
  const htmlFile = join(resolve(outDir), 'index.html');
  writeFileSync(htmlFile, html);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    try {
      await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle', timeout: 20000 });
    } catch {
      // Font online gagal dimuat: lanjut dengan font cadangan
    }
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]));
    const overflow = await page.evaluate(fitInPage);
    const slides = await page.$$('.slide');
    const files = [];
    for (let i = 0; i < slides.length; i++) {
      const file = join(resolve(outDir), `slide-${String(i + 1).padStart(2, '0')}.png`);
      await slides[i].screenshot({ path: file });
      files.push(file);
    }
    return { files, overflow };
  } finally {
    await browser.close();
  }
}
