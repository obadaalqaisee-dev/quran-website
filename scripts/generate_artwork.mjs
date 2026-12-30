#!/usr/bin/env node
// Generates the site's original artwork (no third-party images, so the licence is the project's own):
//   * assets/img/prayer/*.svg   — ten prayer-position illustrations (drawn in scripts/illustrations.mjs)
//   * assets/img/wudu/*.svg     — nine wudu-step illustrations (same file)
//   * assets/img/pattern.svg    — tileable eight-point-star (khatam) geometric pattern
//   * assets/img/backdrop.svg   — the home page's night scene, also shown while the installed app starts
//   * assets/img/scenes/*.svg   — the landscape at the head of each page (scripts/scenes.mjs)
//   * assets/icons/*.png        — PWA / favicon icons, rasterised with the test suite's Chromium
//
// Usage: node scripts/generate_artwork.mjs            (needs `npm ci` in tests/ for the PNG icons)
//        node scripts/generate_artwork.mjs --svg-only

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PRAYER_ART, WUDU_ART } from './illustrations.mjs';
import { SCENES, backdrop } from './scenes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (rel, data) => { mkdirSync(dirname(join(ROOT, rel)), { recursive: true }); writeFileSync(join(ROOT, rel), data); };

// --------------------------------------------------------------------------- educational illustrations
for (const [id, svg] of Object.entries(PRAYER_ART)) out(`assets/img/prayer/${id}.svg`, svg);
for (const [id, svg] of Object.entries(WUDU_ART)) out(`assets/img/wudu/${id}.svg`, svg);

// --------------------------------------------------------------------------- geometric pattern
// Eight-point star (two overlapping squares) on a square lattice, with interlacing lines: a classic
// khatam sulaymani grid. One 80×80 tile repeats seamlessly.
function star(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.76;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}
function patternTile(stroke, opacity) {
  return `<g fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1.2">
    <polygon points="${star(40, 40, 22)}"/>
    <rect x="24.4" y="24.4" width="31.2" height="31.2" transform="rotate(45 40 40)"/>
    <rect x="24.4" y="24.4" width="31.2" height="31.2"/>
    <path d="M0,40 H18 M62,40 H80 M40,0 V18 M40,62 V80"/>
    <polygon points="${star(0, 0, 14)}"/><polygon points="${star(80, 0, 14)}"/><polygon points="${star(0, 80, 14)}"/><polygon points="${star(80, 80, 14)}"/>
  </g>`;
}
out('assets/img/pattern.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">${patternTile('#d8bd7a', 0.55)}</svg>\n`);

// --------------------------------------------------------------------------- backdrop (hero / installed app)
out('assets/img/backdrop.svg', backdrop());
for (const [id, draw] of Object.entries(SCENES)) out(`assets/img/scenes/${id}.svg`, draw());

// --------------------------------------------------------------------------- app icon
function iconSvg({ maskable = false } = {}) {
  const inset = maskable ? 0.2 : 0.06; // maskable icons keep content inside the 80 % safe zone
  const s = 512;
  const r = maskable ? 0 : 112;
  const k = (1 - inset * 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#892c4a"/><stop offset="1" stop-color="#521427"/></radialGradient>
  <pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse">${patternTile('#d8bd7a', 0.16)}</pattern></defs>
  <rect width="${s}" height="${s}" rx="${r}" fill="url(#g)"/>
  <rect width="${s}" height="${s}" rx="${r}" fill="url(#p)"/>
  <g transform="translate(${s / 2} ${s / 2}) scale(${k}) translate(${-s / 2} ${-s / 2})">
    <polygon points="${star(256, 256, 176)}" fill="none" stroke="#d8bd7a" stroke-width="10"/>
    <!-- an open book (mushaf) on a stand -->
    <path d="M256,206 C214,180 160,176 118,186 V330 C160,320 214,324 256,350 Z" fill="#fffaf0"/>
    <path d="M256,206 C298,180 352,176 394,186 V330 C352,320 298,324 256,350 Z" fill="#f3ead3"/>
    <path d="M256,206 V350" stroke="#b8923f" stroke-width="6"/>
    <path d="M140,214 C180,206 220,212 244,226 M140,240 C180,232 220,238 244,252 M140,266 C180,258 220,264 244,278 M140,292 C180,284 220,290 244,304" stroke="#761e3b" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.7"/>
    <path d="M268,226 C292,212 332,206 372,214 M268,252 C292,238 332,232 372,240 M268,278 C292,264 332,258 372,266 M268,304 C292,290 332,284 372,292" stroke="#761e3b" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.7"/>
    <path d="M196,372 L256,336 L316,372" stroke="#d8bd7a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>
</svg>`;
}
out('assets/img/icon.svg', `${iconSvg()}\n`);

if (process.argv.includes('--svg-only')) process.exit(0);

// --------------------------------------------------------------------------- rasterise icons
const require = createRequire(join(ROOT, 'tests', 'package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
async function png(svg, size, rel) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg style="display:block;width:${size}px;height:${size}px" `)}</body></html>`);
  out(rel, await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } }));
}
await png(iconSvg(), 192, 'assets/icons/icon-192.png');
await png(iconSvg(), 512, 'assets/icons/icon-512.png');
await png(iconSvg({ maskable: true }), 512, 'assets/icons/maskable-512.png');
await png(iconSvg({ maskable: true }), 180, 'assets/icons/apple-touch-icon.png');
await png(iconSvg(), 32, 'assets/icons/favicon-32.png');
// The small sign of a notification on Android: only its shape is used, so it is white on nothing.
await png(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><polygon points="${star(256, 256, 236)}" fill="none" stroke="#fff" stroke-width="30"/><path d="M244 200C206 178 166 174 130 182V322C166 314 206 318 244 340ZM268 200C306 178 346 174 382 182V322C346 314 306 318 268 340Z" fill="#fff"/></svg>`, 96, 'assets/icons/badge-96.png');
// The picture shown when a link to the site is shared (1200×630).
await page.setViewportSize({ width: 1200, height: 630 });
const amiri = readFileSync(join(ROOT, 'assets/fonts/amiri-arabic-700-normal.woff2')).toString('base64');
await page.setContent(`<!doctype html><style>@font-face{font-family:A;src:url(data:font/woff2;base64,${amiri})}body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;font-family:A;text-align:center;color:#fff}svg{position:absolute;inset:0;width:100%;height:100%}div{position:absolute;inset:0;background:linear-gradient(#26070f99,#26070f11 70%)}h1{position:absolute;top:44px;width:100%;margin:0;font-size:112px;line-height:1.5;text-shadow:0 4px 30px #000a}p{position:absolute;top:212px;width:100%;margin:0;font-size:44px;color:#e6c98a;text-shadow:0 2px 14px #000c}</style>${backdrop()}<div></div><h1 dir="rtl">القرآن الكريم</h1><p dir="rtl">كتاب الله هدى ورحمة</p>`);
await page.evaluate(() => document.fonts.ready);
out('assets/img/share.png', await page.screenshot());
await browser.close();
console.log('artwork generated');
