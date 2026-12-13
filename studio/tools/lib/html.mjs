// Mengubah konten JSON + brand kit menjadi satu dokumen HTML berisi elemen .slide
export const SIZES = {
  carousel: { width: 1080, height: 1350 },
  poster: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
};
export const LAYOUTS = ['cover', 'points', 'text', 'quote', 'cta'];

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// **tebal** -> <strong>, baris baru -> <br>
const rich = (s = '') => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');

function fontsLink(fonts) {
  const fams = [...new Set([fonts.heading, fonts.body, fonts.arabic].filter(Boolean))];
  const q = fams.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700;800`).join('&');
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?${q}&display=block" rel="stylesheet">`;
}

// Pola geometris islami (bintang 8) sebagai ornamen halus
const pattern = (color) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'><g fill='none' stroke='${color}' stroke-width='1.2' opacity='0.5'><rect x='35' y='35' width='50' height='50'/><rect x='35' y='35' width='50' height='50' transform='rotate(45 60 60)'/><circle cx='60' cy='60' r='12'/></g></svg>`,
  )}")`;

function css(brand, size) {
  const c = brand.colors;
  const stack = (f) => `'${f}', '${brand.fonts.arabic}', 'Noto Color Emoji', sans-serif`;
  const tall = size.height > 1500;
  return `
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#222;font-family:${stack(brand.fonts.body)};color:${c.text}}
  .slide{position:relative;width:${size.width}px;height:${size.height}px;overflow:hidden;display:flex;flex-direction:column;
    padding:${tall ? '120px 90px 110px' : '80px 84px 72px'};background:radial-gradient(120% 80% at 85% 0%, ${c.surface} 0%, ${c.bg} 60%);}
  .slide::before{content:'';position:absolute;inset:0;background-image:${pattern(c.primary)};background-size:120px;opacity:.07;pointer-events:none}
  .slide.has-img{background:${c.bg} center/cover no-repeat}
  .slide.has-img::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg, ${c.bg}66 0%, ${c.bg}cc 45%, ${c.bg}f7 100%);}
  .slide > *{position:relative;z-index:1}
  .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:${tall ? 80 : 48}px}
  .brand{display:flex;align-items:center;gap:18px;font-weight:700;font-size:26px;letter-spacing:.02em}
  .logo{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:24px;
    background:linear-gradient(135deg, ${c.accent}, ${c.primary});color:${c.bg}}
  .page{font-weight:700;font-size:24px;color:${c.muted};letter-spacing:.1em}
  .content{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:center;gap:34px}
  .kicker.ar{font-size:44px;padding:10px 32px;font-family:'${brand.fonts.arabic}',serif}
  .kicker{align-self:flex-start;padding:12px 26px;border:2px solid ${c.primary};border-radius:999px;color:${c.accent};font-weight:600;font-size:30px}
  .title{font-family:${stack(brand.fonts.heading)};font-weight:800;line-height:1.08;letter-spacing:-.02em;font-size:${tall ? 108 : 96}px}
  .title strong,.body strong,.points strong{color:${c.primary}}
  .gold{background:linear-gradient(135deg, ${c.accent} 0%, ${c.primary} 60%);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .body{font-size:${tall ? 42 : 38}px;line-height:1.45;color:${c.muted};font-weight:500}
  .points{list-style:none;display:flex;flex-direction:column;gap:22px}
  .points li{display:flex;gap:26px;align-items:center;padding:26px 30px;border-radius:24px;background:${c.surface}cc;border:1px solid ${c.primary}33;font-size:38px;font-weight:600;line-height:1.3}
  .num{flex:none;width:64px;height:64px;border-radius:18px;display:grid;place-items:center;background:${c.primary};color:${c.bg};font-weight:800;font-size:30px}
  .qmark{font-size:220px;line-height:.6;height:110px;color:${c.primary};font-family:Georgia,serif}
  .cta-btn{align-self:flex-start;padding:28px 52px;border-radius:999px;background:linear-gradient(135deg, ${c.accent}, ${c.primary});color:${c.bg};font-weight:800;font-size:40px;box-shadow:0 20px 50px -15px ${c.primary}aa}
  .contact{font-size:32px;font-weight:600;color:${c.accent}}
  .bottom{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:${tall ? 60 : 40}px;font-size:24px;color:${c.muted}}
  .legal{font-size:22px;opacity:.85;max-width:70%}
  .swipe{font-weight:700;color:${c.accent};white-space:nowrap}
  .rule{width:120px;height:6px;border-radius:6px;background:${c.primary}}
  `;
}

function inner(s, brand) {
  const ar = /[\u0600-\u06FF]/.test(s.kicker || '') ? ' ar' : '';
  const kicker = s.kicker ? `<div class="kicker${ar}" data-fit>${esc(s.kicker)}</div>` : '';
  const title = s.title ? `<h1 class="title" data-fit>${rich(s.title)}</h1>` : '';
  const body = s.body ? `<p class="body" data-fit>${rich(s.body)}</p>` : '';
  switch (s.layout) {
    case 'cover':
      return `${kicker}<div class="rule"></div>${title.replace('class="title"', 'class="title gold"')}${body}`;
    case 'points':
      return `${kicker}${title}<ol class="points" data-fit>${(s.points || [])
        .map((p, i) => `<li><span class="num">${i + 1}</span><span>${rich(p)}</span></li>`)
        .join('')}</ol>${body}`;
    case 'text':
      return `${kicker}${title}<div class="rule"></div>${body}`;
    case 'quote':
      return `<div class="qmark">“</div>${title}${body}`;
    case 'cta':
      return `${kicker}${title}${body}<div class="cta-btn">${esc(s.cta || 'Hubungi kami')}</div>${
        brand.contact?.wa ? `<div class="contact">WhatsApp ${esc(brand.contact.wa)}</div>` : ''
      }`;
  }
}

/** content = {type, slides:[{layout, kicker?, title?, body?, points?, cta?, image?}]} */
export function buildHtml(content, brand) {
  const type = content?.type ?? 'carousel';
  const size = SIZES[type];
  if (!size) throw new Error(`type "${type}" tidak dikenal. Pilih: ${Object.keys(SIZES).join(', ')}`);
  const slides = content?.slides;
  if (!Array.isArray(slides) || slides.length === 0) throw new Error('Konten wajib punya "slides" (minimal 1 slide).');
  slides.forEach((s, i) => {
    if (!LAYOUTS.includes(s.layout)) throw new Error(`Slide ${i + 1}: layout "${s.layout}" tidak dikenal. Pilih: ${LAYOUTS.join(', ')}`);
  });
  const n = slides.length;
  const body = slides
    .map((s, i) => {
      const last = i === n - 1;
      const showLegal = type !== 'carousel' || last || s.layout === 'cta';
      const img = s.image ? ` style="background-image:url('${esc(s.image)}')"` : '';
      return `<section class="slide ${s.layout}${s.image ? ' has-img' : ''}"${img}>
  <div class="top"><div class="brand"><div class="logo">${esc(brand.logoText)}</div>${esc(brand.name)}</div>${
        type === 'carousel' && n > 1 ? `<div class="page">${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}</div>` : ''
      }</div>
  <div class="content">${inner(s, brand)}</div>
  <div class="bottom"><div class="legal">${showLegal && brand.legal ? esc(brand.legal) : esc(brand.handle)}</div>${
        type === 'carousel' && !last ? '<div class="swipe">Geser →</div>' : `<div>${esc(brand.handle)}</div>`
      }</div>
</section>`;
    })
    .join('\n');
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">${fontsLink(brand.fonts)}<style>${css(brand, size)}</style></head><body>
${body}
</body></html>`;
}
