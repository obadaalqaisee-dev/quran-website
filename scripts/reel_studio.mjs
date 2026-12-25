// Shared parts of the reel renderers (render_quran_reels.mjs, render_narrated_reels.mjs): the drawn landscapes,
// the verified ayah texts, and encoding. Needs ffmpeg and Playwright.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const { chromium } = createRequire(import.meta.url)('playwright');
export const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
export const W = 720, H = 1280, FPS = 25;
const OUT = join(REPO, 'assets/video/reels');

export const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? null : process.argv[i + 1]; };
export const readRows = (file) => JSON.parse(gunzipSync(readFileSync(join(REPO, 'backend/app/data', file))));
const { rows } = readRows('ayahs.json.gz');
export const ayahId = (s, a) => rows.find((r) => r[1] === s && r[2] === a)[0];
const BASMALA = `${rows[0][3]} `;
/** The verified text, without the rub' al-hizb sign (a division of the Mushaf) and the basmala before a first ayah. */
export const ayahText = (s, a) => {
  const text = rows.find((r) => r[1] === s && r[2] === a)[3].replace(/^۞\s*/, '');
  return a === 1 && s > 1 && text.startsWith(BASMALA) ? text.slice(BASMALA.length) : text;
};
export const arabic = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

const font = (file) => `url(data:font/woff2;base64,${readFileSync(join(REPO, 'assets/fonts', file)).toString('base64')})`;
export const BASE_CSS = `
@font-face{font-family:Q;src:${font('amiri-arabic-400-normal.woff2')}}
@font-face{font-family:U;font-weight:200 1000;src:${font('cairo-arabic-wght-normal.woff2')};unicode-range:U+0600-06FF,U+FB50-FEFF}
@font-face{font-family:U;font-weight:200 1000;src:${font('cairo-latin-wght-normal.woff2')};unicode-range:U+0000-02FF,U+2000-206F}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:#000;color:#fff}
canvas,.shade{position:absolute;inset:0}`;

// Runs in the page. Everything depends only on the time, so a render can be repeated exactly.
export function installScenes({ W, H }) {
  const c = document.getElementById('c').getContext('2d');
  const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (v, o = 1) => `rgba(${v.slice(0, 3).map(Math.round)},${o})`;
  const sky = (stops) => { const g = c.createLinearGradient(0, 0, 0, H); stops.forEach(([p, col]) => g.addColorStop(p, css(col))); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const glow = (x, y, r, col, o) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, o)); g.addColorStop(0.35, css(col, o * 0.4)); g.addColorStop(1, css(col, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const disc = (x, y, r, col) => { c.fillStyle = css(col); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const r1 = rnd(77);
  const stars = Array.from({ length: 230 }, () => ({ x: r1() * W, y: r1() ** 1.4 * H * 0.8, r: 0.5 + r1() ** 4 * 1.9, p: r1() * 6.3, s: 0.5 + r1() * 1.3 }));
  const drawStars = (t, o) => { for (const s of stars) { c.fillStyle = `rgba(255,250,235,${o * (0.55 + 0.4 * Math.sin(t * s.s + s.p))})`; c.beginPath(); c.arc((s.x + t * 0.7) % W, s.y, s.r, 0, 7); c.fill(); } };
  const ridge = (base, amp, seed, rough, shift, top, bottom) => {
    const wave = (x) => { let y = 0; for (let i = 0; i < rough; i++) y += Math.sin(x * 0.0042 * 1.9 ** i + seed * (i + 1.7)) / 1.75 ** i; return y; };
    const g = c.createLinearGradient(0, base - amp * 1.6, 0, Math.min(H, base + 330)); g.addColorStop(0, css(top)); g.addColorStop(1, css(bottom)); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 3) c.lineTo(x, base - amp * wave(x + shift)); c.lineTo(W, H); c.fill();
  };
  const palm = (x, y, h, t, col) => {
    const lean = 16 + 5 * Math.sin(t * 0.5), tx = x + lean, ty = y - h; c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(4, h * 0.045);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 4, y - h * 0.5, tx, ty); c.stroke();
    for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.04 + 0.092 * i) + 0.05 * Math.sin(t * 0.9 + i), l = h * 0.46, ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.55 + l * 0.34, mx = tx + Math.cos(a) * l * 0.55, my = ty + Math.sin(a) * l * 0.75; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my - 5, ex, ey); c.quadraticCurveTo(mx, my + h * 0.075, tx, ty + 3); c.fill(); }
  };
  const peak = (top, bottom) => {
    const g = c.createLinearGradient(0, 860, 0, 1200); g.addColorStop(0, top); g.addColorStop(1, bottom); c.fillStyle = g;
    c.beginPath(); c.moveTo(-20, 1220); [[90, 1120], [170, 1060], [232, 965], [285, 905], [322, 872], [362, 880], [408, 925], [470, 985], [548, 1050], [640, 1120], [760, 1190]].forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(760, H); c.lineTo(-20, H); c.fill();
  };
  const scenes = {
    // Night turning to dawn: ease after hardship.
    dawn(t, k) {
      const d = 0.12 + 0.88 * k;
      sky([[0, mix([8, 14, 38], [52, 84, 142], d)], [0.42, mix([22, 32, 70], [150, 128, 160], d)], [0.7, mix([54, 50, 92], [250, 178, 120], d)], [1, [30, 30, 50]]]);
      drawStars(t, 0.85 * (1 - d));
      const y = 960 - 90 * d; glow(360, y, 620, [255, 196, 120], 0.25 + 0.6 * d); disc(360, y, 44, mix([255, 190, 130], [255, 240, 205], d));
      [[900, 46, 3, 5, [96, 84, 124]], [975, 54, 9, 5, [62, 58, 98]], [1070, 60, 5, 4, [34, 36, 68]], [1165, 48, 12, 4, [14, 18, 38]]].forEach(([b, a, s, n, col], i) => ridge(b, a, s, n, t * (1 + i * 1.6), mix(mix(col, [8, 12, 30], 0.45), mix(col, [255, 170, 120], 0.24 - i * 0.06), d), mix(col, [12, 16, 34], 0.55)));
    },
    // A calm sea under the moon.
    sea(t, k, moon = true) {
      sky([[0, [5, 16, 38]], [0.45, [16, 52, 84]], [0.66, [66, 122, 142]], [1, [8, 32, 52]]]); drawStars(t, 0.6);
      const hz = 850; glow(360, 690, 520, [214, 236, 240], moon ? 0.5 : 0.25); if (moon) disc(360, 690, 50, [246, 246, 230]);
      const g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#3d7f92'); g.addColorStop(0.25, '#1b5069'); g.addColorStop(1, '#04172a'); c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
      for (let i = 0; i < 95; i++) {
        const q = i / 95, y = hz + 3 + q ** 1.7 * (H - hz), wob = Math.sin(t * 0.9 + i * 1.7), wide = 30 + q * 150 + 22 * wob;
        c.fillStyle = `rgba(236,244,228,${(0.5 - 0.42 * q) * (0.7 + 0.3 * Math.sin(t * 1.3 + i * 2.3))})`;
        c.beginPath(); c.ellipse(360 + Math.sin(t * 0.6 + i * 0.9) * (4 + 26 * q), y, wide, 1 + q * 2.6, 0, 0, 7); c.fill();
        c.fillStyle = `rgba(160,214,224,${0.1 * (1 - q)})`; c.beginPath(); c.ellipse((i * 211 + t * (5 + 12 * q)) % (W + 200) - 100, y, 40 + 90 * q, 0.8 + q * 1.6, 0, 0, 7); c.fill();
      }
    },
    // The same sea without the moon, for long texts.
    shore(t, k) { scenes.sea(t, k, false); },
    // A clear night over a quiet town with a minaret.
    stars(t) {
      sky([[0, [6, 8, 30]], [0.5, [24, 28, 78]], [0.82, [84, 66, 124]], [1, [30, 26, 60]]]);
      c.save(); c.translate(360, 480); c.rotate(-0.85); c.scale(1, 0.26); glowAt(620, 0.2); c.restore();
      drawStars(t, 1); glow(360, 1090, 520, [240, 180, 140], 0.28);
      c.fillStyle = '#0c0d28'; const r = rnd(5);
      for (let x = -10; x < W;) { const w = 46 + r() * 70, h = 60 + r() * 90; c.fillRect(x, 1190 - h, w + 1, 300); x += w; }
      c.fillRect(250, 1040, 220, 260); c.beginPath(); c.arc(360, 1044, 88, Math.PI, 0); c.fill(); c.fillRect(358, 925, 4, 40);
      c.fillRect(538, 850, 36, 400); c.fillRect(527, 900, 58, 12); c.fillRect(530, 1010, 52, 10); c.beginPath(); c.moveTo(538, 850); c.quadraticCurveTo(540, 815, 556, 785); c.quadraticCurveTo(572, 815, 574, 850); c.fill();
      const q = rnd(31); for (let i = 0; i < 20; i++) { c.fillStyle = `rgba(255,206,120,${0.55 + 0.2 * Math.sin(t * 0.8 + i * 2)})`; c.fillRect(q() * W, 1150 + q() * 110, 6, 10); }
      function glowAt(rad, o) { const g = c.createRadialGradient(0, 0, 0, 0, 0, rad); g.addColorStop(0, `rgba(190,180,255,${o})`); g.addColorStop(1, 'rgba(190,180,255,0)'); c.fillStyle = g; c.fillRect(-rad, -rad, rad * 2, rad * 2); }
    },
    // Light falling on dunes.
    dunes(t, k) {
      sky([[0, [40, 48, 78]], [0.4, [138, 100, 98]], [0.68, [240, 176, 112]], [1, [110, 62, 40]]]);
      glow(560, 170, 900, [255, 220, 150], 0.42 + 0.25 * k);
      c.save(); c.globalCompositeOperation = 'screen'; c.translate(600, -60);
      for (let i = 0; i < 9; i++) { c.save(); c.rotate(0.02 + i * 0.13 + 0.012 * Math.sin(t * 0.35 + i)); const g = c.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, `rgba(255,226,165,${0.2 + 0.07 * Math.sin(t * 0.5 + i * 2.1)})`); g.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(62, 1250); c.lineTo(-62, 1250); c.fill(); c.restore(); }
      c.restore();
      [[930, 38, 4, [206, 138, 86], [150, 88, 54]], [1020, 52, 8, [176, 106, 62], [104, 56, 36]], [1135, 46, 2, [122, 68, 42], [48, 26, 22]]].forEach(([b, a, s, top, bot], i) => ridge(b, a, s, 2, t * (1.2 + i), top, bot));
      const r = rnd(9); for (let i = 0; i < 60; i++) { const x = (r() * W + t * (5 + r() * 9)) % W, y = (r() * H - t * (4 + r() * 8) + H * 4) % H; c.fillStyle = `rgba(255,232,180,${0.16 + 0.22 * r()})`; c.beginPath(); c.arc(x, y, 0.8 + r() * 1.7, 0, 7); c.fill(); }
    },
    // The night sky from above the Earth, with the moon going through its phases.
    cosmos(t, k) {
      sky([[0, [4, 6, 22]], [0.55, [12, 20, 56]], [1, [20, 38, 84]]]);
      c.save(); c.translate(360, 420); c.rotate(-0.6); c.scale(1, 0.24); const g = c.createRadialGradient(0, 0, 0, 0, 0, 640); g.addColorStop(0, 'rgba(170,180,255,.26)'); g.addColorStop(1, 'rgba(170,180,255,0)'); c.fillStyle = g; c.fillRect(-640, -640, 1280, 1280); c.restore();
      drawStars(t, 1);
      const mx = 590, my = 118, r = 42, f = Math.cos(k * Math.PI); glow(mx, my, 190, [220, 226, 255], 0.3); disc(mx, my, r, [36, 42, 74]);
      c.fillStyle = '#f3efdc'; c.beginPath(); c.arc(mx, my, r, -Math.PI / 2, Math.PI / 2); c.ellipse(mx, my, r * Math.abs(f), r, 0, Math.PI / 2, -Math.PI / 2, f > 0); c.fill();
      glow(360, 1900, 1010, [90, 170, 255], 0.9);
      const e = c.createRadialGradient(360, 1900, 640, 360, 1900, 850); e.addColorStop(0, '#071a38'); e.addColorStop(0.9, '#12427a'); e.addColorStop(1, '#5fb0ee'); c.fillStyle = e; c.beginPath(); c.arc(360, 1900, 850, 0, 7); c.fill();
    },
    // A seedling growing in the morning light.
    seed(t, k) {
      sky([[0, [16, 44, 58]], [0.5, [52, 110, 104]], [0.8, [196, 190, 130]], [1, [40, 40, 24]]]);
      glow(360, 900, 640, [255, 236, 170], 0.35 + 0.3 * k);
      const r = rnd(13); for (let i = 0; i < 46; i++) { const x = (r() * W + 14 * Math.sin(t * 0.5 + i)) % W, y = (r() * H - t * (6 + r() * 9) + H * 5) % H; c.fillStyle = `rgba(255,244,196,${0.1 + 0.22 * r()})`; c.beginPath(); c.arc(x, y, 1 + r() * 2.6, 0, 7); c.fill(); }
      ridge(1150, 16, 3, 3, 0, [74, 54, 36], [26, 18, 14]);
      const tall = 40 + 190 * k, sway = 7 * Math.sin(t * 0.8), top = [360 + sway, 1146 - tall];
      c.lineCap = 'round'; c.strokeStyle = '#3f7a3c'; c.lineWidth = 8; c.beginPath(); c.moveTo(360, 1156); c.quadraticCurveTo(352, 1150 - tall / 2, ...top); c.stroke();
      const leaf = (x, y, a, len) => { c.save(); c.translate(x, y); c.rotate(a); const l = c.createLinearGradient(0, 0, len, 0); l.addColorStop(0, '#3f7f3c'); l.addColorStop(1, '#a4d46c'); c.fillStyle = l; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.42, len, 0); c.quadraticCurveTo(len * 0.45, len * 0.24, 0, 0); c.fill(); c.restore(); };
      const len = 26 + 74 * k; leaf(...top, -0.5 + sway * 0.008, len); leaf(...top, Math.PI + 0.5 + sway * 0.008, len);
      if (k > 0.4) { const m = (k - 0.4) * 90; leaf(357 + sway / 2, 1150 - tall * 0.5, -0.25, m); leaf(357 + sway / 2, 1150 - tall * 0.5, Math.PI + 0.25, m); }
    },
    // A wide river at dusk between palms.
    river(t) {
      sky([[0, [22, 26, 62]], [0.45, [92, 66, 104]], [0.7, [238, 158, 104]], [1, [30, 40, 66]]]); drawStars(t, 0.3);
      glow(200, 900, 560, [255, 196, 130], 0.55); disc(200, 893, 34, [255, 226, 176]); ridge(925, 10, 6, 3, 0, [92, 62, 82], [60, 44, 66]);
      const g = c.createLinearGradient(0, 935, 0, H); g.addColorStop(0, '#c98a78'); g.addColorStop(0.3, '#5d5478'); g.addColorStop(1, '#141d3c'); c.fillStyle = g; c.fillRect(0, 935, W, H);
      for (let i = 0; i < 70; i++) { const q = i / 70, y = 940 + q ** 1.6 * 340; c.fillStyle = `rgba(255,214,170,${0.22 * (1 - q) + 0.04})`; c.beginPath(); c.ellipse((i * 173 + t * (10 + 26 * q)) % (W + 260) - 130, y, 30 + 90 * q, 0.9 + 2 * q, 0, 0, 7); c.fill(); }
      palm(642, 1010, 250, t, '#17142c'); palm(706, 1030, 180, t + 2, '#17142c'); palm(30, 1000, 130, t + 4, '#241c38');
      c.fillStyle = '#17142c'; c.beginPath(); c.moveTo(W, 985); c.quadraticCurveTo(600, 990, 520, 1050); c.quadraticCurveTo(640, 1080, W, 1090); c.fill();
      const r = rnd(21); c.strokeStyle = '#0f1226'; for (let i = 0; i < 34; i++) { const x = r() * 250 - 20, h = 60 + r() * 130, b = 8 * Math.sin(t * 0.9 + i); c.lineWidth = 3 + r() * 3; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x, H - h / 2, x + b + 10, H - h); c.stroke(); }
    },
    // A mountain at night with a far light on its side.
    mount(t) {
      sky([[0, [5, 8, 26]], [0.6, [26, 30, 70]], [1, [40, 30, 50]]]); drawStars(t, 0.95);
      ridge(930, 44, 11, 4, 0, [42, 44, 84], [20, 20, 44]); peak('#15162f', '#0b0b1c');
      const f = 0.8 + 0.13 * Math.sin(t * 5.1) + 0.07 * Math.sin(t * 11.7); glow(492, 1020, 300, [255, 176, 80], 0.6 * f); glow(492, 1020, 44, [255, 238, 190], 0.95 * f);
      ridge(1170, 26, 4, 3, 0, [16, 14, 30], [8, 8, 18]);
    },
    // Mount Hira before dawn: a quiet light over the summit.
    hira(t, k) {
      sky([[0, [8, 12, 34]], [0.55, mix([30, 40, 86], [70, 86, 140], k)], [0.8, mix([70, 60, 96], [226, 168, 128], k)], [1, [30, 26, 46]]]); drawStars(t, 0.9 - 0.5 * k);
      glow(330, 830, 420, [255, 232, 180], 0.3 + 0.35 * k); peak('#2a2338', '#0e0c1a'); ridge(1175, 24, 8, 3, 0, [26, 20, 34], [10, 8, 18]);
    },
    // The sea, parted: walls of water on both sides of a dry path.
    parted(t) {
      sky([[0, [16, 34, 66]], [0.5, [70, 120, 150]], [0.75, [226, 214, 176]], [1, [120, 100, 80]]]); glow(360, 900, 520, [255, 240, 200], 0.6);
      c.fillStyle = '#c8a77a'; c.beginPath(); c.moveTo(335, 960); c.lineTo(385, 960); c.lineTo(640, H); c.lineTo(80, H); c.fill();
      for (const side of [-1, 1]) {
        const X = (x) => 360 + side * x, edge = (q) => 20 + 270 * q ** 1.7, top = (q) => 955 - 60 * q - 110 * q ** 2;
        const g = c.createLinearGradient(X(20), 0, X(380), 0); g.addColorStop(0, '#6fc0cc'); g.addColorStop(0.35, '#1f7590'); g.addColorStop(1, '#0a3354'); c.fillStyle = g;
        c.beginPath(); c.moveTo(X(20), 960); for (let i = 0; i <= 40; i++) { const q = i / 40; c.lineTo(X(20 + 350 * q), top(q) + 5 * Math.sin(t * 2 + i * 0.9) * (0.3 + q)); } c.lineTo(X(370), H); for (let i = 40; i >= 0; i--) { const q = i / 40; c.lineTo(X(edge(q)), 960 + (H - 960) * q); } c.fill();
        const r = rnd(side + 8); for (let i = 0; i < 60; i++) { const q = 0.08 + r() * 0.9, x = 20 + 350 * q, hi = top(q), lo = Math.min(H, 960 + 320 * Math.min(1, ((x - 20) / 270)) ** 0.6), y = hi + ((r() + t * (0.1 + 0.1 * r())) % 1) * (lo - hi); c.fillStyle = `rgba(210,244,248,${0.1 + 0.16 * r()})`; c.beginPath(); c.ellipse(X(x), y, 1.5 + 2 * q, 8 + 26 * q, 0, 0, 7); c.fill(); }
      }
    },
    // Palm groves in the morning.
    palms(t, k) {
      sky([[0, [28, 62, 110]], [0.55, [120, 160, 180]], [0.8, [250, 214, 156]], [1, [90, 74, 50]]]); glow(420, 930, 620, [255, 238, 186], 0.5 + 0.25 * k); disc(420, 930 - 40 * k, 40, [255, 248, 220]);
      ridge(985, 26, 5, 3, 0, [156, 142, 128], [120, 104, 88]); ridge(1090, 16, 9, 2, 0, [116, 96, 62], [52, 42, 30]);
      [[70, 1130, 190], [160, 1150, 250], [560, 1140, 230], [650, 1165, 300], [300, 1120, 120], [470, 1118, 110]].forEach(([x, y, h], i) => palm(x, y, h, t + i * 1.3, h < 150 ? '#4d5a3c' : '#1f2c22')); ridge(1215, 12, 3, 2, 0, [44, 40, 28], [20, 18, 14]);
    },
    // A quiet background for the lessons.
    calm(t) {
      sky([[0, [10, 29, 66]], [0.55, [22, 58, 116]], [1, [8, 20, 46]]]); glow(360 + 60 * Math.sin(t * 0.15), 200, 700, [244, 214, 150], 0.2);
      c.strokeStyle = 'rgba(244,223,174,.075)'; c.lineWidth = 2;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { c.save(); c.translate(x * 180, y * 180 + 10); for (const a of [0, Math.PI / 4]) { c.save(); c.rotate(a + t * 0.02); c.strokeRect(-52, -52, 104, 104); c.restore(); } c.restore(); }
    },
  };
  window.ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  window.scene = (name, t, k) => scenes[name](t, k);
}

/** An empty page of the same browser (scripts/end_card.mjs). */
export async function openPage() {
  const browser = await chromium.launch();
  return { browser, page: await browser.newPage() };
}

/** A page with `html` in it, the scenes, and `play` (which defines window.load and window.draw). */
export async function openStage(html, play) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(html);
  await page.evaluate(installScenes, { W, H });
  await page.evaluate(play);
  await page.evaluate(() => Promise.all([document.fonts.load('60px Q', 'الله'), document.fonts.load('600 27px U', 'سورة'), document.fonts.load('600 27px U', 'abc')]));
  return { browser, page };
}

export async function takeStills(page, name, times, dir) {
  mkdirSync(dir, { recursive: true });
  for (const [i, t] of times.entries()) {
    await page.evaluate((x) => window.draw(x), t);
    await page.screenshot({ path: join(dir, `${name}-${String(i + 1).padStart(2, '0')}.png`) });
  }
}

/** Draws every frame, adds the sound (ffmpeg input options and filter), and saves <name>.mp4 and its poster. */
export async function encode(page, { name, total, input, filter, poster }) {
  const mp4 = join(OUT, `${name}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', ...input,
    '-filter_complex', `[1:a]${filter},apad[a]`, '-map', '0:v', '-map', '[a]', '-t', String(total),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_range=tv:out_color_matrix=bt709',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'close');
  for (let i = 0; i < Math.round(total * FPS); i++) {
    await page.evaluate((t) => window.draw(t), i / FPS);
    if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 94 }))) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  if ((await done)[0] !== 0) throw new Error(`ffmpeg failed for ${name}`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(poster), '-i', mp4, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', join(OUT, `${name}.webp`)]);
  console.log(name, total.toFixed(1), 's');
}
