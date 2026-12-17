// VIP on-site content template: job-site clips + Fabian midway + Fabian with CTA at the end.
// Usage: node 04-Agents/templates/onsite-video/build.js <job-folder>
// The job folder holds job.json and source/ (clips + founder photo). See README.md.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const T = __dirname;
const JOB = path.resolve(process.argv[2] || '.');
const job = JSON.parse(fs.readFileSync(path.join(JOB, 'job.json'), 'utf8'));
const SRC = path.join(JOB, 'source');
const OV = path.join(JOB, 'overlays');
const SEG = path.join(JOB, 'segments');
fs.mkdirSync(OV, { recursive: true }); fs.mkdirSync(SEG, { recursive: true });

const FPS = 30, X = 0.4; // crossfade seconds
const GRADE = 'eq=contrast=1.06:saturation=1.08:gamma=0.98,colorbalance=rh=0.03:bh=-0.03:bs=0.02,vignette=PI/6';
const ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an'];
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const b64 = (f, mime) => `data:${mime};base64,` + fs.readFileSync(f).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/<(?!\/?g>)/g, '&lt;');

const font = b64(path.join(T, 'fonts/fraunces-latin-600-normal.woff2'), 'font/woff2');
const logo = b64(path.join(T, 'logo-header.png'), 'image/png');
const CSS = `@font-face{font-family:Fraunces;src:url('${font}');font-weight:600}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
g{color:#C9A961}
.shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(20,24,56,0) 0%,rgba(20,24,56,.55) 16%,rgba(20,24,56,.82) 30%,rgba(20,24,56,.5) 44%,rgba(20,24,56,0) 58%)}
.tag{position:absolute;left:84px;top:150px;font:600 22px Inter;letter-spacing:.22em;text-transform:uppercase;color:#F5EFE2;background:rgba(20,24,56,.55);padding:14px 22px;border-left:3px solid #C9A961}
.box{position:absolute;left:84px;right:150px;bottom:400px}
.step{display:flex;align-items:baseline;gap:20px;margin-bottom:22px}
.num{font:600 64px Fraunces,serif;color:#C9A961;line-height:1}
.lab{font:600 28px Inter;letter-spacing:.24em;text-transform:uppercase;color:#C9A961}
.eyebrow{font:600 26px Inter;letter-spacing:.24em;text-transform:uppercase;color:#C9A961;display:flex;align-items:center;gap:18px;margin-bottom:26px}
.eyebrow:before{content:'';width:56px;height:2px;background:#C9A961}
h1{font:600 74px/1.12 Fraunces,serif;color:#F5EFE2;letter-spacing:-.01em;text-shadow:0 2px 24px rgba(0,0,0,.35)}`;

const shotHTML = (s) => `<!doctype html><style>${CSS}</style><div class="shade"></div>
<div class="tag">On site &nbsp;·&nbsp; ${esc(job.location)}</div><div class="box">
${s.step ? `<div class="step"><span class="num">${s.step}</span><span class="lab">${esc(s.label)}</span></div>`
         : s.label ? `<div class="eyebrow">${esc(s.label)}</div>` : ''}
<h1>${s.caption}</h1></div>`;

const founderHTML = (s) => `<!doctype html><style>${CSS}</style><div class="shade"></div><div class="box">
<div class="eyebrow">${esc(s.eyebrow)}</div><h1>${s.caption}</h1></div>`;

const e = job.end;
const endHTML = `<!doctype html><style>${CSS}
.panel{position:absolute;inset:0;background:linear-gradient(to top,#141838 0%,#141838 30%,rgba(26,31,78,.92) 48%,rgba(26,31,78,.35) 62%,rgba(26,31,78,0) 72%)}
.wrap{position:absolute;left:0;right:0;bottom:300px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 80px}
.card{background:#fff;border-radius:22px;padding:18px 26px;margin-bottom:40px}.card img{width:360px;display:block}
h1{font-size:72px}.eyebrow{justify-content:center}.eyebrow:after{content:'';width:56px;height:2px;background:#C9A961}
.cta{margin-top:44px;background:#C9A961;color:#141838;font:700 36px Inter;padding:28px 52px;border-radius:999px}
.phone{margin-top:40px;font:600 62px Fraunces,serif;color:#C9A961}
.web{margin-top:10px;font:500 32px Inter;color:#F5EFE2;letter-spacing:.06em}
.trust{margin-top:36px;font:600 21px Inter;color:#BAAEA1;letter-spacing:.2em;text-transform:uppercase}</style>
<div class="panel"></div><div class="wrap"><div class="card"><img src="${logo}"></div>
<div class="eyebrow">${esc(e.eyebrow)}</div><h1>${e.headline}</h1>
<div class="cta">${esc(e.cta)}</div><div class="phone">${esc(e.phone)}</div>
<div class="web">${esc(e.web)}</div><div class="trust">${esc(e.trust)}</div></div>`;

function clipSeg(i, s) {
  ff(['-ss', String(s.start), '-t', String(s.dur), '-i', path.join(SRC, s.clip), '-loop', '1', '-t', String(s.dur), '-i', path.join(OV, `${i}.png`),
    '-filter_complex', `[0:v]scale=1080:1920:flags=lanczos,setsar=1,${GRADE},fps=${FPS}[v];[1:v]format=rgba,fade=in:st=0.25:d=0.5:alpha=1[o];[v][o]overlay=0:0:shortest=1`,
    ...ENC, path.join(SEG, `${i}.mp4`)]);
}
function photoSeg(i, d, z0, z1, fadeOut) {
  const n = Math.round(d * FPS);
  ff(['-loop', '1', '-t', String(d), '-i', path.join(SRC, job.founderPhoto), '-loop', '1', '-t', String(d), '-i', path.join(OV, `${i}.png`),
    '-filter_complex', `[0:v]crop=ih*9/16:ih:iw*${job.founderCropX}-ih*9/32:0,scale=2160:3840:flags=lanczos,zoompan=z='${z0}+(${z1}-${z0})*on/${n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=${FPS},setsar=1,${GRADE}[v];[1:v]format=rgba,fade=in:st=0.35:d=0.6:alpha=1[o];[v][o]overlay=0:0:shortest=1${fadeOut ? `,fade=out:st=${d - 0.5}:d=0.5` : ''}`,
    ...ENC, path.join(SEG, `${i}.mp4`)]);
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const shoot = async (html, name, omit = true) => {
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OV, name), omitBackground: omit });
  };
  for (const [i, s] of job.shots.entries()) await shoot(s.founder ? founderHTML(s) : shotHTML(s), `${i}.png`);
  await shoot(endHTML, 'end.png');
  await b.close();

  const segs = [];
  for (const [i, s] of job.shots.entries()) { s.founder ? photoSeg(i, s.dur, 1.0, 1.07) : clipSeg(i, s); segs.push(`${i}.mp4`); }
  photoSeg('end', e.dur, 1.07, 1.0, true); segs.push('end.mp4');

  let fc = '', prev = '[0:v]', off = 0;
  for (let i = 1; i < segs.length; i++) {
    off = +(off + dur(path.join(SEG, segs[i - 1])) - X).toFixed(3);
    fc += `${prev}[${i}:v]xfade=transition=fade:duration=${X}:offset=${off}[x${i}];`; prev = `[x${i}]`;
  }
  fc += `${prev}format=yuv420p[out]`;
  const out = path.join(JOB, job.output);
  ff([...segs.flatMap((s) => ['-i', path.join(SEG, s)]), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-filter_complex', fc, '-map', '[out]', '-map', `${segs.length}:a`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out]);
  console.log(`done: ${out}  (${dur(out).toFixed(1)}s)`);
})();
