// Membangun komposisi HyperFrames (HTML -> MP4) vertikal 1080x1920 dari konten JSON + brand kit.
// Aturan HyperFrames: tiap elemen bertimer punya class="clip" + data-start/data-duration,
// satu timeline GSAP yang di-pause dan didaftarkan ke window.__timelines, tanpa fetch jaringan.
const W = 1080;
const H = 1920;
const DEFAULT_SCENE = 3.5;
export const VIDEO_LAYOUTS = ['cover', 'points', 'text', 'quote', 'cta'];

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rich = (s = '') => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
const r2 = (n) => Math.round(n * 100) / 100;

function sceneInner(s, brand, id) {
  const isAr = /[؀-ۿ]/.test(s.kicker || '');
  const kicker = s.kicker ? `<div class="kicker${isAr ? ' ar' : ''} a">${esc(s.kicker)}</div>` : '';
  const title = s.title ? `<h1 class="title a${s.layout === 'cover' ? ' gold' : ''}">${rich(s.title)}</h1>` : '';
  const body = s.body ? `<p class="body a">${rich(s.body)}</p>` : '';
  switch (s.layout) {
    case 'cover':
      return `${kicker}<div class="rule a"></div>${title}${body}`;
    case 'points':
      return `${kicker}${title}<ol class="points">${(s.points || [])
        .map((p, i) => `<li class="a"><span class="num">${i + 1}</span><span>${rich(p)}</span></li>`)
        .join('')}</ol>${body}`;
    case 'text':
      return `${kicker}${title}<div class="rule a"></div>${body}`;
    case 'quote':
      return `<div class="qmark a">“</div>${title}${body}`;
    case 'cta':
      return `${kicker}${title}${body}<div class="cta-btn a">${esc(s.cta || 'Hubungi kami')}</div>${
        brand.contact?.wa ? `<div class="contact a">WhatsApp ${esc(brand.contact.wa)}</div>` : ''
      }${brand.legal ? `<div class="legal a">${esc(brand.legal)}</div>` : ''}`;
  }
  return '';
}

/** video = {scenes:[{layout, kicker?, title?, body?, points?, cta?, image?, duration?}]} -> {html, duration} */
export function buildVideoHtml(video, brand) {
  const scenes = video?.scenes;
  if (!Array.isArray(scenes) || scenes.length === 0) throw new Error('Video wajib punya "scenes" (minimal 1 scene).');
  scenes.forEach((s, i) => {
    if (!VIDEO_LAYOUTS.includes(s.layout)) throw new Error(`Scene ${i + 1}: layout "${s.layout}" tidak dikenal. Pilih: ${VIDEO_LAYOUTS.join(', ')}`);
  });
  const c = brand.colors;
  let t = 0;
  const timed = scenes.map((s, i) => {
    const d = r2(s.duration ?? DEFAULT_SCENE);
    const item = { ...s, id: `s${i + 1}`, start: r2(t), duration: d };
    t += d;
    return item;
  });
  const total = r2(t);

  const sceneHtml = timed
    .map(
      (s) => `      <section id="${s.id}" class="scene clip" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1">
        ${s.image ? `<div class="bgimg"><img id="${s.id}-img" src="${esc(s.image)}" alt=""></div><div class="shade"></div>` : ''}
        <div class="content">${sceneInner(s, brand, s.id)}</div>
      </section>`,
    )
    .join('\n');

  // Animasi: elemen .a tiap scene masuk berurutan; gambar zoom pelan (Ken Burns); keluar memudar.
  const anim = timed
    .map((s) => {
      const out = r2(s.start + s.duration - 0.35);
      return `  tl.from("#${s.id} .a", { y: 70, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.14 }, ${r2(s.start + 0.1)});
  tl.to("#${s.id} .content", { opacity: 0, y: -40, duration: 0.3, ease: "power2.in" }, ${out});${
        s.image ? `\n  tl.fromTo("#${s.id}-img", { scale: 1.0 }, { scale: 1.14, duration: ${s.duration}, ease: "none" }, ${s.start});` : ''
      }`;
    })
    .join('\n');

  const stack = `'${brand.fonts.heading}', '${brand.fonts.arabic}', sans-serif`;
  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="assets/gsap.min.js"></script>
    <style>
      @font-face { font-family: 'Plus Jakarta Sans'; src: url('assets/fonts/PlusJakartaSans-latin.woff2') format('woff2'); font-weight: 200 800; }
      @font-face { font-family: 'Plus Jakarta Sans'; src: url('assets/fonts/PlusJakartaSans-latin-ext.woff2') format('woff2'); font-weight: 200 800; unicode-range: U+0100-024F, U+1E00-1EFF, U+20A0-20CF; }
      @font-face { font-family: 'Noto Naskh Arabic'; src: url('assets/fonts/NotoNaskhArabic-arabic.woff2') format('woff2'); font-weight: 400 700; }
      :root { --bg: ${c.bg}; --surface: ${c.surface}; --primary: ${c.primary}; --accent: ${c.accent}; --text: ${c.text}; --muted: ${c.muted}; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: var(--bg); }
      #root { position: relative; width: 100%; height: 100%; font-family: ${stack}; color: var(--text); overflow: hidden; }
      #bg { position: absolute; inset: 0; background: radial-gradient(120% 70% at 85% 0%, var(--surface) 0%, var(--bg) 62%); }
      #glow { position: absolute; width: 900px; height: 900px; left: -300px; top: 1100px; border-radius: 50%; background: radial-gradient(circle, ${c.primary}33 0%, transparent 70%); }
      #topbar { position: absolute; left: 90px; right: 90px; top: 110px; display: flex; align-items: center; gap: 20px; font-weight: 700; font-size: 30px; z-index: 5; }
      .logo { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 28px; background: linear-gradient(135deg, var(--accent), var(--primary)); color: var(--bg); }
      #handle { position: absolute; left: 90px; bottom: 120px; font-size: 28px; color: var(--muted); z-index: 5; }
      #bar { position: absolute; left: 0; bottom: 0; height: 10px; width: ${W}px; background: var(--primary); transform-origin: 0 50%; z-index: 6; }
      .scene { position: absolute; inset: 0; z-index: 2; }
      .bgimg { position: absolute; inset: 0; overflow: hidden; }
      .bgimg img { width: 100%; height: 100%; object-fit: cover; }
      .shade { position: absolute; inset: 0; background: linear-gradient(180deg, ${c.bg}55 0%, ${c.bg}cc 50%, ${c.bg}f5 100%); }
      .content { position: absolute; left: 90px; right: 90px; top: 300px; bottom: 260px; display: flex; flex-direction: column; justify-content: center; gap: 40px; }
      .kicker { align-self: flex-start; padding: 14px 30px; border: 3px solid var(--primary); border-radius: 999px; color: var(--accent); font-weight: 600; font-size: 36px; }
      .kicker.ar { font-family: 'Noto Naskh Arabic', serif; font-size: 52px; padding: 10px 36px; }
      .title { font-weight: 800; font-size: 104px; line-height: 1.08; letter-spacing: -0.02em; }
      .title strong, .body strong, .points strong { color: var(--primary); }
      .gold { background: linear-gradient(135deg, var(--accent) 0%, var(--primary) 60%); -webkit-background-clip: text; background-clip: text; color: transparent; }
      .body { font-size: 46px; line-height: 1.45; color: var(--muted); font-weight: 500; }
      .rule { width: 140px; height: 8px; border-radius: 8px; background: var(--primary); }
      .points { list-style: none; display: flex; flex-direction: column; gap: 26px; }
      .points li { display: flex; gap: 28px; align-items: center; padding: 30px 34px; border-radius: 28px; background: ${c.surface}dd; border: 2px solid ${c.primary}44; font-size: 44px; font-weight: 600; line-height: 1.3; }
      .num { flex: none; width: 76px; height: 76px; border-radius: 20px; display: grid; place-items: center; background: var(--primary); color: var(--bg); font-weight: 800; font-size: 36px; }
      .qmark { font-size: 260px; line-height: 0.6; height: 130px; color: var(--primary); font-family: Georgia, serif; }
      .cta-btn { align-self: flex-start; padding: 34px 60px; border-radius: 999px; background: linear-gradient(135deg, var(--accent), var(--primary)); color: var(--bg); font-weight: 800; font-size: 48px; }
      .contact { font-size: 40px; font-weight: 700; color: var(--accent); }
      .legal { font-size: 26px; color: var(--muted); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}">
      <div id="bg" class="clip" data-start="0" data-duration="${total}" data-track-index="0"></div>
      <div id="glow" class="clip" data-start="0" data-duration="${total}" data-track-index="2"></div>
${sceneHtml}
      <div id="topbar" class="clip" data-start="0" data-duration="${total}" data-track-index="3"><div class="logo">${esc(brand.logoText)}</div><span>${esc(brand.name)}</span></div>
      <div id="handle" class="clip" data-start="0" data-duration="${total}" data-track-index="4">${esc(brand.handle)}</div>
      <div id="bar" class="clip" data-start="0" data-duration="${total}" data-track-index="5"></div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#bar", { scaleX: 0 }, { scaleX: 1, duration: ${total}, ease: "none" }, 0);
      tl.fromTo("#glow", { x: 0, y: 0 }, { x: 420, y: -380, duration: ${total}, ease: "sine.inOut" }, 0);
${anim}
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
  return { html, duration: total };
}
