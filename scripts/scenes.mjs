// The site's landscapes: one wide scene for the head of each page (assets/img/scenes) and the home page's backdrop.
// Original vector drawings (no third-party art), without people. Used by scripts/generate_artwork.mjs.

const n = (v) => Number(v.toFixed(1));
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let ids = 0;
const uid = () => { ids += 1; return `g${ids}`; };

const linear = (stops, { x2 = 0, y2 = 1 } = {}) => { const id = uid(); return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a === 1 ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`]; };
const radial = (stops) => { const id = uid(); return [id, `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`]; };
const sky = (w, h, stops) => { const [id, d] = linear(stops); return `${d}<rect width="${w}" height="${h}" fill="url(#${id})"/>`; };
const glow = (x, y, r, color, a = 0.8) => { const [id, d] = radial([[0, color, a], [0.4, color, a * 0.35], [1, color, 0]]); return `${d}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
const stars = (w, h, count, seed, a = 0.9) => { const r = rnd(seed); return `<g fill="#fff6dc">${Array.from({ length: count }, () => `<circle cx="${n(r() * w)}" cy="${n(r() ** 1.4 * h)}" r="${n(0.5 + r() ** 3 * 1.7)}" opacity="${n(a * (0.35 + 0.65 * r()))}"/>`).join('')}</g>`; };
const moon = (x, y, r, color = '#fbeec4') => `${glow(x, y, r * 5, color, 0.45)}<path d="M${n(x + r * 0.35)} ${n(y - r * 0.94)}A${r} ${r} 0 1 0 ${n(x + r * 0.94)} ${n(y + r * 0.35)}A${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(x + r * 0.35)} ${n(y - r * 0.94)}Z" fill="${color}"/>`;

/** Rolling ground from the left edge to the right one. */
function hills(w, h, base, amp, seed, top, bottom, rough = 3) {
  const r = rnd(seed);
  const p = Array.from({ length: rough }, () => r() * 6.3);
  const y = (x) => base - amp * p.reduce((s, q, i) => s + Math.sin((x / w) * (2.4 + i * 3.1) + q) / (i + 1), 0);
  let d = `M0 ${h}`;
  for (let x = 0; x <= w; x += w / 48) d += `L${n(x)} ${n(y(x))}`;
  const [id, g] = linear([[0, top], [1, bottom]]);
  return `${g}<path d="${d}L${w} ${h}Z" fill="url(#${id})"/>`;
}

// ------------------------------------------------------------------ buildings (origin: the middle of the base line)
const finial = (x, y, s, color = '#e7c77d') => `<g stroke="${color}" fill="none" stroke-width="${n(1.6 * s)}" stroke-linecap="round"><path d="M${x} ${y}V${n(y - 12 * s)}"/><path d="M${n(x - 3.4 * s)} ${n(y - 21 * s)}a4.6 4.6 0 1 0 6.8 0" transform="translate(0 ${n(1.2 * s)})"/></g>`;
const domePath = (x, y, r) => `M${n(x - r)} ${y}C${n(x - r * 1.16)} ${n(y - r * 0.72)} ${n(x - r * 0.42)} ${n(y - r * 1.04)} ${x} ${n(y - r * 1.42)}C${n(x + r * 0.42)} ${n(y - r * 1.04)} ${n(x + r * 1.16)} ${n(y - r * 0.72)} ${n(x + r)} ${y}Z`;
function dome(x, y, r, wall, shade, gold) {
  const [id, g] = linear([[0, wall], [0.55, wall], [1, shade]], { x2: 1, y2: 0 });
  const ribs = [-0.5, 0, 0.5].map((k) => `<path d="M${n(x + r * k * 1.5)} ${y}Q${n(x + r * k * 1.7)} ${n(y - r * 0.75)} ${x} ${n(y - r * 1.4)}" fill="none" stroke="${shade}" stroke-width="1.2" opacity=".55"/>`).join('');
  return `${g}<path d="${domePath(x, y, r)}" fill="url(#${id})"/>${ribs}<rect x="${n(x - r * 1.05)}" y="${y - 1}" width="${n(r * 2.1)}" height="${n(r * 0.16)}" fill="${gold}"/>${finial(x, n(y - r * 1.42), r / 44, gold)}`;
}
const arch = (x, y, w, h) => `M${n(x - w / 2)} ${y}V${n(y - h * 0.55)}C${n(x - w / 2)} ${n(y - h * 0.82)} ${n(x - w * 0.14)} ${n(y - h * 0.9)} ${x} ${n(y - h)}C${n(x + w * 0.14)} ${n(y - h * 0.9)} ${n(x + w / 2)} ${n(y - h * 0.82)} ${n(x + w / 2)} ${n(y - h * 0.55)}V${y}Z`;
function minaret(x, y, h, w, wall, shade, gold, light) {
  const [id, g] = linear([[0, wall], [1, shade]], { x2: 1, y2: 0 });
  const part = (cx, top, bottom, width) => `<rect x="${n(cx - width / 2)}" y="${n(top)}" width="${n(width)}" height="${n(bottom - top)}" fill="url(#${id})"/>`;
  const t = y - h;
  return `${g}${part(x, t + h * 0.42, y, w)}${part(x, t + h * 0.18, t + h * 0.42, w * 0.78)}${part(x, t + h * 0.07, t + h * 0.18, w * 0.52)}`
    + [0.42, 0.18].map((k, i) => `<path d="M${n(x - w * (0.78 - i * 0.14))} ${n(t + h * k)}h${n(w * (1.56 - i * 0.28))}l${n(-w * 0.18)} ${n(w * 0.34)}h${n(-w * (1.2 - i * 0.28))}Z" fill="${gold}"/>`).join('')
    + `<path d="${domePath(x, n(t + h * 0.07), w * 0.34)}" fill="${wall}"/>${finial(x, n(t + h * 0.07 - w * 0.48), w / 30, gold)}`
    + [0.52, 0.68, 0.26].map((k) => `<path d="${arch(x, n(t + h * k + w * 0.5), w * 0.26, w * 0.56)}" fill="${light}"/>`).join('');
}
/** A mosque: hall with lit arches, a large dome between two smaller ones, and minarets. */
function mosque(x, y, s, { wall = '#28407a', shade = '#152550', gold = '#d9b566', light = '#ffdf9a', minarets = [-190, 190], tall = 250 } = {}) {
  const [id, g] = linear([[0, wall], [1, shade]]);
  const [door, dg] = linear([[0, '#fff0c4'], [1, light]]);
  const doors = [-120, -80, -40, 0, 40, 80, 120].map((dx) => `<path d="${arch(dx, 0, dx === 0 ? 34 : 22, dx === 0 ? 62 : 42)}" fill="url(#${door})" opacity="${dx === 0 ? 1 : 0.86}"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}${dg}${glow(0, -30, 210, light, 0.3)}${minarets.map((mx) => minaret(mx, 0, tall, 25, wall, shade, gold, light)).join('')}`
    + `${dome(-88, -78, 30, wall, shade, gold)}${dome(88, -78, 30, wall, shade, gold)}<rect x="-58" y="-104" width="116" height="30" fill="${shade}"/>${[-42, -21, 0, 21, 42].map((dx) => `<path d="${arch(dx, -80, 9, 18)}" fill="${light}" opacity=".9"/>`).join('')}${dome(0, -103, 56, wall, shade, gold)}`
    + `<rect x="-150" y="-76" width="300" height="78" fill="url(#${id})"/><path d="M-150-76H150" stroke="${gold}" stroke-width="3"/>${Array.from({ length: 25 }, (_, i) => `<path d="M${-150 + i * 12.5}-76l6-8 6.500 8Z" fill="${wall}"/>`).join('')}${doors}</g>`;
}
function lantern(x, y, s, len, light = '#ffd98a') {
  const g = '#d9b566';
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-${len}V-34" stroke="${g}" stroke-width="1.6"/>${glow(0, 4, 92, light, 0.5)}<path d="M-5-34H5L16-18H-16Z" fill="${g}"/><path d="M-16-18H16L20 18-20 18Z" fill="${light}" opacity=".94"/><path d="M-16-18H16L20 18H-20ZM-6-18-8 18M6-18 8 18M-18 0H18" fill="none" stroke="#7a5a1e" stroke-width="1.8"/><path d="M-20 18H20L11 30H-11Z" fill="${g}"/><path d="M0 30V40" stroke="${g}" stroke-width="2.4" stroke-linecap="round"/><circle cy="-38" r="4" fill="none" stroke="${g}" stroke-width="1.8"/></g>`;
}
function palm(x, y, h, color, seed = 3) {
  const r = rnd(seed);
  const tx = x + h * 0.08; const ty = y - h;
  const fronds = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI * (0.02 + 0.096 * i); const l = h * (0.42 + 0.08 * r()); const ex = tx + Math.cos(a) * l; const ey = ty + Math.sin(a) * l * 0.5 + l * 0.36; const mx = tx + Math.cos(a) * l * 0.55; const my = ty + Math.sin(a) * l * 0.78; return `M${n(tx)} ${n(ty)}Q${n(mx)} ${n(my - 4)} ${n(ex)} ${n(ey)}Q${n(mx)} ${n(my + h * 0.08)} ${n(tx)} ${n(ty + 3)}Z`; }).join('');
  return `<path d="M${x} ${y}Q${n(x - h * 0.03)} ${n(y - h * 0.5)} ${n(tx)} ${n(ty)}" fill="none" stroke="${color}" stroke-width="${n(h * 0.05)}" stroke-linecap="round"/><path d="${fronds}" fill="${color}"/>`;
}
/** An open Mushaf on its wooden stand (rihal). The lines stand for writing: no text is drawn. */
function mushaf(x, y, s) {
  const [pg, d] = linear([[0, '#fffaf0'], [1, '#eadfc4']]);
  const [wd, d2] = linear([[0, '#a9743a'], [1, '#6d431c']]);
  const rows = (dir) => Array.from({ length: 6 }, (_, i) => `<path d="M${dir * 14} ${-60 + i * 11}Q${dir * 58} ${-80 + i * 11} ${dir * 104} ${-68 + i * 11}"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${d}${d2}${glow(0, -50, 230, '#ffe7a8', 0.55)}<path d="M-104 34-8-18 8-6-84 46ZM104 34 8-18-8-6 84 46Z" fill="url(#${wd})"/><path d="M-120-28 0 14 120-28 116-18 0 26-116-18Z" fill="#14336b"/>`
    + `<path d="M0 8C-34-20-82-28-120-30V-92C-82-92-34-82 0-54Z" fill="url(#${pg})"/><path d="M0 8C34-20 82-28 120-30V-92C82-92 34-82 0-54Z" fill="url(#${pg})"/><path d="M0-54V8" stroke="#c7a55c" stroke-width="2.500"/>`
    + `<g fill="none" stroke="#c7a55c" stroke-width="2"><path d="M-8-6C-38-28-80-36-112-38V-84C-80-84-38-76-8-50ZM8-6C38-28 80-36 112-38V-84C80-84 38-76 8-50Z" opacity=".8"/></g><g fill="none" stroke="#3b4a63" stroke-width="2.600" stroke-linecap="round" opacity=".62" transform="translate(0 -4) scale(.92 .62)">${rows(-1)}${rows(1)}</g></g>`;
}
const star8 = (x, y, r, attrs) => `<path d="${Array.from({ length: 16 }, (_, i) => { const a = (Math.PI / 8) * i - Math.PI / 2; const q = i % 2 ? r * 0.76 : r; return `${i ? 'L' : 'M'}${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}`; }).join('')}Z" ${attrs}/>`;
/** A quiet lattice of eight-pointed stars over the whole picture. */
const lattice = (w, h, a) => { const id = uid(); return `<pattern id="${id}" width="80" height="80" patternUnits="userSpaceOnUse">${star8(40, 40, 24, 'fill="none" stroke="#e7c77d" stroke-width="1"')}${[[0, 0], [80, 0], [0, 80], [80, 80]].map(([x, y]) => star8(x, y, 15, 'fill="none" stroke="#e7c77d" stroke-width="1"')).join('')}</pattern><rect width="${w}" height="${h}" fill="url(#${id})" opacity="${a}"/>`; };
const birds = (list) => `<path d="${list.map(([x, y, s]) => `M${x - 9 * s} ${y - 3 * s}q${5 * s} ${-4 * s} ${9 * s} ${3 * s}q${4 * s} ${-7 * s} ${9 * s} ${-3 * s}`).join('')}" fill="none" stroke="#22315a" stroke-width="2" stroke-linecap="round"/>`;

const W = 1600; const H = 400;
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">${body}</svg>\n`;
const NIGHT = [[0, '#0b1a40'], [0.6, '#1f3f7e'], [1, '#4a6db0']];
const DAWN = [[0, '#27437f'], [0.5, '#8a7fae'], [0.8, '#f2b98a'], [1, '#fbdca6']];

export const SCENES = {
  quran: () => page(`${sky(W, H, NIGHT)}${lattice(W, H, 0.13)}${stars(W, 230, 90, 7)}<g opacity=".9">${mosque(270, 400, 0.72, { wall: '#2b4a8c', shade: '#1a2f63' })}${mosque(1330, 400, 0.72, { wall: '#2b4a8c', shade: '#1a2f63' })}</g>${mushaf(800, 330, 1.65)}${lantern(560, 130, 1, 150)}${lantern(1040, 130, 1, 150)}`),
  tafsir: () => page(`${sky(W, H, [[0, '#13224a'], [1, '#365493']])}${lattice(W, H, 0.2)}${[260, 1340].map((x) => `<path d="${arch(x, 400, 330, 350)}" fill="#0e1b3e" opacity=".55"/><path d="${arch(x, 400, 290, 322)}" fill="none" stroke="#d9b566" stroke-width="2.500" opacity=".7"/>`).join('')}${mushaf(800, 345, 1.45)}${lantern(260, 190, 1.35, 150)}${lantern(1340, 190, 1.35, 150)}${lantern(620, 96, 0.8, 130)}${lantern(980, 96, 0.8, 130)}`),
  audio: () => { const r = rnd(5); return page(`${sky(W, H, [[0, '#101f49'], [0.7, '#2a4f97'], [1, '#6d86c0']])}${stars(W, 220, 80, 21)}${moon(1290, 96, 36)}${hills(W, H, 340, 24, 4, '#1c3164', '#0f1c40')}${mosque(800, 372, 0.95)}<g stroke="#e7c77d" stroke-linecap="round" stroke-width="7">${Array.from({ length: 44 }, (_, i) => { const x = 40 + i * 36; if (x > 560 && x < 1040) return ''; const h = 14 + 74 * Math.abs(Math.sin(i * 0.72)) * (0.5 + 0.5 * r()); return `<path d="M${x} ${n(300 - h / 2)}V${n(300 + h / 2)}" opacity="${n(0.35 + 0.4 * r())}"/>`; }).join('')}</g>`); },
  memorize: () => page(`${sky(W, H, [[0, '#0a1433'], [0.65, '#25407e'], [1, '#6877ad']])}${stars(W, 260, 150, 11)}${moon(300, 104, 44)}${hills(W, H, 330, 26, 9, '#1a2b59', '#0e1a3b')}<g opacity=".95">${mosque(1240, 380, 0.8)}</g>${hills(W, H, 372, 10, 3, '#142349', '#0b1530', 2)}${mushaf(700, 356, 1.2)}${lantern(860, 344, 0.95, 0)}`),
  'learn-prayer': () => { const [m, d] = linear([[0, '#2c5cae'], [1, '#173a78']]); const [w, d2] = linear([[0, '#f8efdc'], [1, '#e6d4b0']]); return page(`${d}${d2}<rect width="${W}" height="${H}" fill="url(#${w})"/><g opacity=".5">${lattice(W, H, 0.75)}</g>${[130, 410, 1190, 1470].map((x) => `<path d="${arch(x, 330, 190, 262)}" fill="#c9dcee"/><path d="${arch(x, 330, 190, 262)}" fill="none" stroke="#b08d3c" stroke-width="5"/><path d="M${x} 72V330M${x - 95} 240H${x + 95}" stroke="#b08d3c" stroke-width="2.500" opacity=".6"/>`).join('')}<path d="${arch(800, 330, 330, 318)}" fill="#14336b"/><path d="${arch(800, 330, 282, 286)}" fill="url(#${m})"/><path d="${arch(800, 330, 330, 318)}" fill="none" stroke="#c79f4a" stroke-width="7"/>${glow(800, 170, 170, '#ffe3a0', 0.5)}${lantern(800, 140, 1.1, 100)}<rect y="330" width="${W}" height="70" fill="#8d5f33"/><path d="M0 332H${W}" stroke="#5f3d1d" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map((i) => { const x = 120 + i * 234; return `<path d="M${x + 14} 340H${x + 176}L${x + 190} 392H${x}Z" fill="#1f4e96"/><path d="M${x + 28} 346H${x + 162}L${x + 172} 386H${x + 18}Z" fill="none" stroke="#e7c77d" stroke-width="2.500"/><path d="M${x + 72} 384V366Q${x + 95} 346 ${x + 118} 366V384" fill="none" stroke="#e7c77d" stroke-width="2.500"/>`; }).join('')}`); },
  academy: () => { const r = rnd(17); const colors = ['#1f4e96', '#b08d3c', '#7a2f2a', '#2f6b55', '#3a2f63', '#c7a55c', '#14336b']; const shelf = (x, y, w) => { let out = `<rect x="${x}" y="${y}" width="${w}" height="8" fill="#5b3a1c"/>`; let p = x + 6; while (p < x + w - 24) { const bw = 13 + r() * 15; const bh = 52 + r() * 26; out += `<rect x="${n(p)}" y="${n(y - bh)}" width="${n(bw)}" height="${n(bh)}" rx="1.5" fill="${colors[Math.floor(r() * colors.length)]}"/><path d="M${n(p + 2)} ${n(y - bh + 9)}h${n(bw - 4)}M${n(p + 2)} ${n(y - 10)}h${n(bw - 4)}" stroke="#efd9a2" stroke-width="1.800" opacity=".8"/>`; p += bw + 2; } return out; }; return page(`${sky(W, H, [[0, '#2a1c12'], [1, '#5a3b20']])}${[0, 1, 2, 3].map((i) => shelf(20, 92 + i * 96, 560) + shelf(1020, 92 + i * 96, 560)).join('')}<path d="${arch(800, 400, 400, 390)}" fill="#0f1f48"/>${stars(0, 0, 0, 1)}<g transform="translate(610 20)">${stars(380, 230, 46, 33)}</g>${moon(890, 110, 26)}<path d="${arch(800, 400, 400, 390)}" fill="none" stroke="#c79f4a" stroke-width="8"/>${mushaf(800, 352, 1.15)}${lantern(610, 120, 1, 140)}${lantern(990, 120, 1, 140)}`); },
  islam: () => { const cloth = '#12151f'; return page(`${sky(W, H, [[0, '#0d1c46'], [0.6, '#34548f'], [1, '#c9b48b']])}${stars(W, 200, 80, 41)}${[70, 330, 1270, 1530].map((x) => minaret(x, 340, 300, 30, '#e9dcc0', '#b9a67f', '#c79f4a', '#8a744a')).join('')}<g>${Array.from({ length: 27 }, (_, i) => `<path d="${arch(30 + i * 60, 340, 44, 96)}" fill="#6f7fa6"/>`).join('')}<path d="M0 340V236H${W}V340" fill="none"/>${Array.from({ length: 28 }, (_, i) => `<rect x="${-6 + i * 60}" y="250" width="16" height="92" fill="#e6d8ba"/>`).join('')}<rect y="222" width="${W}" height="30" fill="#efe3c8"/><path d="M0 238H${W}" stroke="#c79f4a" stroke-width="3"/></g>${sky(0, 0, [[0, '#fff'], [1, '#fff']])}<rect y="340" width="${W}" height="60" fill="#f1ead9"/><path d="${Array.from({ length: 21 }, (_, i) => `M800 300L${-400 + i * 120} 400`).join('')}" stroke="#d9cdb0" stroke-width="1.500"/><ellipse cx="800" cy="380" rx="260" ry="14" fill="#cbbd9b" opacity=".7"/><path d="M690 150 838 130V384L690 372Z" fill="${cloth}"/><path d="M838 130 922 156V366L838 384Z" fill="#1f2433"/><path d="M690 196 838 180V206L690 220ZM838 180 922 202V226L838 206Z" fill="#d9b566"/><path d="M690 230 838 217M838 217 922 236" stroke="#d9b566" stroke-width="2"/><path d="M862 254 892 260V372L862 379Z" fill="#d9b566"/><path d="M690 372 838 384 922 366V372L838 391 690 379Z" fill="#a89a7b"/>${glow(800, 200, 360, '#ffe7b0', 0.28)}`); },
  adhkar: () => page(`${sky(W, H, DAWN)}${stars(W, 110, 30, 5, 0.6)}${glow(800, 330, 520, '#ffe0a0', 0.95)}<circle cx="800" cy="318" r="50" fill="#fff3cf"/>${hills(W, H, 316, 34, 12, '#8d86b5', '#6a6699')}${hills(W, H, 346, 26, 6, '#5e6595', '#3b4678')}<g opacity=".96">${mosque(330, 386, 0.62, { wall: '#3c4a80', shade: '#263463' })}</g>${hills(W, H, 380, 12, 19, '#2b3a6b', '#182450', 2)}${palm(1200, 390, 150, '#1b2850', 3)}${palm(1290, 396, 200, '#17234a', 8)}${palm(1390, 392, 128, '#1b2850', 5)}${birds([[640, 120, 1.2], [700, 96, 0.9], [980, 130, 1.1], [1040, 104, 0.8]])}`),
  prayer: () => { const suns = [[180, 300, '#f6b07a', 15], [420, 160, '#ffd98a', 20], [800, 84, '#fff0b8', 26], [1140, 150, '#ffd98a', 21], [1420, 300, '#f3936b', 17]]; return page(`${sky(W, H, [[0, '#16305f'], [0.55, '#5f7db5'], [0.85, '#f0bd92'], [1, '#f7d3a0']])}<path d="M60 380C260 20 1340 20 1540 380" fill="none" stroke="#fbe6b4" stroke-width="2.500" stroke-dasharray="3 11" stroke-linecap="round"/>${suns.map(([x, y, c, r]) => `${glow(x, y, r * 4.5, c, 0.65)}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}${hills(W, H, 352, 20, 14, '#5b6ea6', '#36477f')}${mosque(800, 384, 1.08)}${hills(W, H, 386, 8, 4, '#1f3164', '#101d44', 2)}${palm(470, 392, 120, '#15244e', 2)}${palm(1130, 394, 134, '#15244e', 6)}`); },
  journey: () => { const [p, d] = linear([[0, '#fbe3ae'], [1, '#d9b066']]); return page(`${d}${sky(W, H, [[0, '#2c5294'], [0.6, '#9fb3d3'], [1, '#fbe2b5']])}${glow(1130, 170, 380, '#fff0c0', 0.9)}${hills(W, H, 262, 40, 21, '#8fa2c6', '#7389b4')}<g opacity=".95">${mosque(1130, 236, 0.5, { wall: '#dfe5f1', shade: '#a9b7d4', light: '#ffe2a0' })}</g>${hills(W, H, 300, 30, 8, '#5f8a78', '#3f6b5c')}${hills(W, H, 344, 26, 15, '#43705c', '#264a3d')}<path d="M560 400C640 350 980 372 1000 326 1016 290 1090 300 1104 270 1112 254 1122 246 1128 238L1140 238C1140 252 1132 262 1130 276 1122 312 1062 306 1064 338 1062 384 860 372 800 400Z" fill="url(#${p})"/>${palm(330, 384, 150, '#1c3b30', 4)}${palm(420, 392, 104, '#21443a', 7)}${palm(1330, 380, 120, '#1c3b30', 9)}${birds([[720, 96, 1.2], [780, 74, 0.9], [860, 108, 0.8]])}`); },
  progress: () => { const r = rnd(29); const tree = (x, y, h) => `<path d="M${x} ${y}C${x - 6} ${y - h * 0.4} ${x + 6} ${y - h * 0.6} ${x} ${y - h}" stroke="#6b4a2a" stroke-width="${n(h * 0.07)}" fill="none" stroke-linecap="round"/>${Array.from({ length: 16 }, () => `<circle cx="${n(x + (r() - 0.5) * h * 0.9)}" cy="${n(y - h * (0.85 + r() * 0.45))}" r="${n(h * (0.13 + r() * 0.09))}" fill="${['#3f7d5b', '#2f6b4b', '#5a9a6c'][Math.floor(r() * 3)]}"/>`).join('')}${Array.from({ length: 7 }, () => `<circle cx="${n(x + (r() - 0.5) * h * 0.8)}" cy="${n(y - h * (0.85 + r() * 0.4))}" r="${n(h * 0.028)}" fill="#e7b84f"/>`).join('')}`; return page(`${sky(W, H, [[0, '#4f7fbd'], [0.7, '#cfe0ea'], [1, '#f5ecd0']])}${glow(260, 110, 300, '#fff3c8', 0.95)}<circle cx="260" cy="110" r="38" fill="#fff6d8"/>${hills(W, H, 300, 30, 31, '#a9c6b4', '#86ac98')}${hills(W, H, 346, 20, 7, '#76a486', '#4c8064')}${[[300, 60], [520, 90], [780, 126], [1060, 164], [1370, 206]].map(([x, h]) => tree(x, 382, h)).join('')}${hills(W, H, 386, 7, 12, '#4a8062', '#2d5a44', 2)}${birds([[900, 80, 1.1], [960, 60, 0.8]])}`); },
};

/** The home page's backdrop, also shown while the installed app starts. */
export function backdrop() {
  const [w, h] = [1600, 1000];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice">${sky(w, h, [[0, '#060f2b'], [0.45, '#12306a'], [0.8, '#3a62a8'], [1, '#7f93c4']])}${lattice(w, h, 0.1)}${stars(w, 640, 190, 3)}${moon(1290, 210, 58)}${hills(w, h, 850, 40, 13, '#2c4c8c', '#1b3266')}<g opacity=".75">${mosque(360, 872, 0.62, { wall: '#34569a', shade: '#223c74' })}${mosque(1240, 874, 0.58, { wall: '#34569a', shade: '#223c74' })}</g>${mosque(800, 926, 1.02)}${hills(w, h, 940, 14, 5, '#16285a', '#0a1536', 2)}${palm(180, 966, 170, '#0c1838', 4)}${palm(1400, 962, 180, '#0c1838', 9)}${palm(1480, 970, 128, '#0f1d42', 2)}${lantern(150, 190, 1.5, 150)}${lantern(330, 120, 1.05, 130)}${lantern(1480, 180, 1.4, 150)}</svg>\n`;
}
