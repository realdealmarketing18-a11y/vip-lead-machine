// Renders the text overlays (transparent PNGs, 1080x1920) and the end card.
// Copy lives here, in one place. Run: node render-overlays.js
const { chromium } = require('playwright');
const path = require('path');

const D = __dirname;
const fs = require('fs');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(D, 'fonts/fraunces-latin-600-normal.woff2')).toString('base64');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(D, 'source/logo-header.png')).toString('base64');

// scene id -> { eyebrow, headline (use <g>..</g> for gold accent) }
const scenes = {
  s1: { tag: true, eyebrow: '', headline: 'A paint sample is <g>4 square feet.</g>' },
  s2: { tag: true, eyebrow: '', headline: 'Your home is about <g>3,000.</g>' },
  s3: { tag: true, eyebrow: '', headline: 'Choosing from the sample is a test <g>750 times too small.</g>' },
  s4: { eyebrow: 'Fabian Real &nbsp;·&nbsp; Founder', headline: 'So before we paint a wall, we show you <g>your actual home</g> in every color.' },
  s5: { tag: true, eyebrow: 'The preparation', headline: 'Every door and window <g>wrapped.</g>' },
  s6: { tag: true, eyebrow: 'The materials', headline: 'Sherwin-Williams Emerald and Duration. <g>Two full coats.</g>' },
  s7: { tag: true, eyebrow: 'The finish', headline: 'A clean site every evening. <g>A founder’s walkthrough</g> at the end.' },
  s8: { tag: true, eyebrow: 'Complimentary &nbsp;·&nbsp; 30 minutes', headline: 'Your home in every color. An itemized estimate. <g>Before you sign.</g>' },
};

const base = `
@font-face { font-family: Fraunces; src: url('${font}'); font-weight: 600; }
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1920px; background:transparent; }
g { color:#C9A961; }
`;

const overlay = (s) => `<!doctype html><html><head><style>${base}
.shade { position:absolute; inset:0;
  background: linear-gradient(to top, rgba(20,24,56,0) 0%, rgba(20,24,56,.55) 16%, rgba(20,24,56,.82) 30%, rgba(20,24,56,.55) 44%, rgba(20,24,56,0) 58%); }
.box { position:absolute; left:84px; right:150px; bottom:400px; }
.eyebrow { font:600 26px Inter; letter-spacing:.24em; text-transform:uppercase; color:#C9A961;
  display:flex; align-items:center; gap:18px; margin-bottom:26px; }
.eyebrow:before { content:''; width:56px; height:2px; background:#C9A961; }
h1 { font:600 74px/1.12 Fraunces, serif; color:#F5EFE2; letter-spacing:-.01em;
  text-shadow: 0 2px 24px rgba(0,0,0,.35); }
.tag { position:absolute; left:84px; top:150px; font:600 22px Inter; letter-spacing:.22em; text-transform:uppercase;
  color:#F5EFE2; background:rgba(20,24,56,.55); padding:14px 22px; border-left:3px solid #C9A961; }
</style></head><body><div class="shade"></div>${s.tag ? '<div class="tag">On site &nbsp;·&nbsp; Santa Barbara condominiums</div>' : ''}<div class="box">
${s.eyebrow ? `<div class="eyebrow">${s.eyebrow}</div>` : ''}<h1>${s.headline}</h1></div></body></html>`;

const endcard = `<!doctype html><html><head><style>${base}
body { background: radial-gradient(ellipse at 50% 35%, #262c66 0%, #1A1F4E 45%, #141838 100%); }
.wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:0 90px 240px; text-align:center; }
.card { background:#fff; border-radius:28px; padding:34px 44px; box-shadow:0 20px 60px rgba(0,0,0,.35); }
.card img { width:640px; display:block; }
.rule { width:120px; height:2px; background:#C9A961; margin:80px 0 56px; }
h1 { font:600 66px/1.15 Fraunces, serif; color:#F5EFE2; }
.cta { margin-top:64px; background:#C9A961; color:#141838; font:700 34px Inter; letter-spacing:.02em;
  padding:30px 48px; border-radius:999px; }
.phone { margin-top:52px; font:600 64px Fraunces, serif; color:#C9A961; letter-spacing:.01em; }
.web { margin-top:14px; font:500 34px Inter; color:#F5EFE2; letter-spacing:.06em; }
.trust { margin-top:58px; font:600 22px Inter; color:#BAAEA1; letter-spacing:.22em; text-transform:uppercase; }
</style></head><body><div class="wrap">
<div class="card"><img src="${logo}"></div>
<div class="rule"></div>
<h1>See your home in every color <g>before a single brushstroke.</g></h1>
<div class="cta">Claim Your Complimentary Color Consultation</div>
<div class="phone">(949) 418-6461</div>
<div class="web">viphomepainting.com</div>
<div class="trust">2-Year Warranty &nbsp;·&nbsp; Licensed, Bonded &amp; Insured</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const [id, s] of Object.entries(scenes)) {
    await p.setContent(overlay(s)); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(D, `overlays/${id}.png`), omitBackground: true });
  }
  await p.setContent(endcard, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(D, 'overlays/end.png') });
  await b.close();
  console.log('overlays rendered');
})();
