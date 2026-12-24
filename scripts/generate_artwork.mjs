#!/usr/bin/env node
// Generates the site's original artwork (no third-party images, so the licence is the project's own):
//   * assets/img/prayer/*.svg   — ten prayer-position illustrations (drawn in scripts/illustrations.mjs)
//   * assets/img/wudu/*.svg     — nine wudu-step illustrations (same file)
//   * assets/img/pattern.svg    — tileable eight-point-star (khatam) geometric pattern
//   * assets/img/backdrop.svg   — arch-and-pattern backdrop for the hero and the installed app
//   * assets/icons/*.png        — PWA / favicon icons, rasterised with the test suite's Chromium
//
// Usage: node scripts/generate_artwork.mjs            (needs `npm ci` in tests/ for the PNG icons)
//        node scripts/generate_artwork.mjs --svg-only

import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PRAYER_ART, WUDU_ART } from './illustrations.mjs';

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
const backdrop = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="khatam" width="80" height="80" patternUnits="userSpaceOnUse">${patternTile('#d8bd7a', 0.22)}</pattern>
    <radialGradient id="glow" cx="50%" cy="38%" r="60%">
      <stop offset="0" stop-color="#2b5f9e"/><stop offset="0.55" stop-color="#102a5c"/><stop offset="1" stop-color="#06142e"/>
    </radialGradient>
    <linearGradient id="archFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1f4e96" stop-opacity="0.0"/><stop offset="1" stop-color="#030b1c" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#glow)"/>
  <rect width="1600" height="1000" fill="url(#khatam)"/>
  <!-- a pointed (Islamic) arch framing the centre -->
  <path d="M520,1000 V520 C520,330 640,210 800,120 C960,210 1080,330 1080,520 V1000 Z" fill="url(#archFill)" stroke="#d8bd7a" stroke-opacity="0.45" stroke-width="3"/>
  <path d="M560,1000 V530 C560,360 665,250 800,170 C935,250 1040,360 1040,530 V1000" fill="none" stroke="#d8bd7a" stroke-opacity="0.25" stroke-width="2"/>
  <!-- side arcades -->
  <g fill="none" stroke="#d8bd7a" stroke-opacity="0.18" stroke-width="2">
    <path d="M120,1000 V640 C120,540 180,480 250,440 C320,480 380,540 380,640 V1000"/>
    <path d="M1220,1000 V640 C1220,540 1280,480 1350,440 C1420,480 1480,540 1480,640 V1000"/>
  </g>
  <polygon points="${star(800, 340, 46)}" fill="none" stroke="#d8bd7a" stroke-opacity="0.6" stroke-width="2"/>
</svg>
`;
out('assets/img/backdrop.svg', backdrop);

// --------------------------------------------------------------------------- app icon
function iconSvg({ maskable = false } = {}) {
  const inset = maskable ? 0.2 : 0.06; // maskable icons keep content inside the 80 % safe zone
  const s = 512;
  const r = maskable ? 0 : 112;
  const k = (1 - inset * 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#2b5f96"/><stop offset="1" stop-color="#12335a"/></radialGradient>
  <pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse">${patternTile('#d8bd7a', 0.16)}</pattern></defs>
  <rect width="${s}" height="${s}" rx="${r}" fill="url(#g)"/>
  <rect width="${s}" height="${s}" rx="${r}" fill="url(#p)"/>
  <g transform="translate(${s / 2} ${s / 2}) scale(${k}) translate(${-s / 2} ${-s / 2})">
    <polygon points="${star(256, 256, 176)}" fill="none" stroke="#d8bd7a" stroke-width="10"/>
    <!-- an open book (mushaf) on a stand -->
    <path d="M256,206 C214,180 160,176 118,186 V330 C160,320 214,324 256,350 Z" fill="#fbf7ec"/>
    <path d="M256,206 C298,180 352,176 394,186 V330 C352,320 298,324 256,350 Z" fill="#f3ead3"/>
    <path d="M256,206 V350" stroke="#b8923f" stroke-width="6"/>
    <path d="M140,214 C180,206 220,212 244,226 M140,240 C180,232 220,238 244,252 M140,266 C180,258 220,264 244,278 M140,292 C180,284 220,290 244,304" stroke="#1c4f82" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.7"/>
    <path d="M268,226 C292,212 332,206 372,214 M268,252 C292,238 332,232 372,240 M268,278 C292,264 332,258 372,266 M268,304 C292,290 332,284 372,292" stroke="#1c4f82" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.7"/>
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
await browser.close();
console.log('artwork generated');
