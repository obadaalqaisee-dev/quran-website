// Educational illustrations: ten prayer positions and nine wudu steps. Original vector drawings made for this
// project (no third-party art). Used by scripts/generate_artwork.mjs, which writes them to assets/img/.
//
// Conventions
//   * One visual language: a faceless worshipper in an ankle-length thobe and cap, on a prayer mat, in profile
//     facing the qibla (to the right). Front views are used only where a profile cannot show the point.
//   * Numbered gold markers match the numbered legend that the page shows under the drawing (translated HTML,
//     data in assets/js/data/prayer-lessons.js and wudu-steps.js). No text is baked into the drawings.
//   * Light and dark: `file.svg` is the light drawing, `file.svg#dark` the dark one (same file, :target).
//   * Every solid form is shaded: its darker tone, then the lighter one shifted towards the light (top left), both
//     clipped to one outline. Parts joined in one solid() (arm, palm, fingers) share a single contour.
//   * Washed areas in the wudu drawings have a water-blue contour, with splashes and drops where the water falls.

const n = (v) => Number(v.toFixed(1));

/** Smooth path through points (Catmull-Rom → Bézier). A point with a third item `1` is a sharp corner. */
function smooth(pts, closed = true, k = 0.17) {
  const len = pts.length;
  const at = (i) => (closed ? pts[(i + len) % len] : pts[Math.max(0, Math.min(len - 1, i))]);
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (closed ? len : len - 1); i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}
const area = (pts) => pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
/** Overlapping outlines fill as one form only when they all turn the same way. */
const joined = (parts, k) => parts.map((p) => smooth(area(p) < 0 ? [...p].reverse() : p, true, k)).join('');
const SHADED = new Set(['skin', 'cloth', 'hair', 'beard', 'cap', 'metal', 'basin']);
let ids = 0;
/** One shaded form made of one or more overlapping outlines. */
function solid(cls, parts, { k, shift } = {}) {
  ids += 1;
  const id = `f${ids}`;
  const xs = parts.flat().map((p) => p[0]);
  const ys = parts.flat().map((p) => p[1]);
  const depth = shift ?? Math.min(5, Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.16);
  return `<defs><path id="${id}" vector-effect="non-scaling-stroke" d="${joined(parts, k)}"/><clipPath id="c${id}"><use href="#${id}"/></clipPath></defs>`
    + `<use href="#${id}" class="edge"/><use href="#${id}" class="${cls}-dark"/><g clip-path="url(#c${id})"><use href="#${id}" class="${cls}" transform="translate(${n(-depth)} ${n(-depth * 0.7)})"/></g>`;
}
const shape = (cls, pts, k) => (SHADED.has(cls) ? solid(cls, [pts], { k }) : `<path class="${cls}" d="${smooth(pts, true, k)}"/>`);
const line = (cls, pts, k) => `<path class="${cls}" d="${smooth(pts, false, k)}"/>`;

/** A tapered limb along joints: [[x, y, halfWidth], …], with rounded ends, as an outline. */
function limbOutline(joints) {
  const left = [];
  const right = [];
  joints.forEach(([x, y, w], i) => {
    const a = joints[Math.max(0, i - 1)];
    const b = joints[Math.min(joints.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * w;
    const ny = ((b[0] - a[0]) / l) * w;
    left.push([x + nx, y + ny]);
    right.unshift([x - nx, y - ny]);
  });
  const [ex, ey, ew] = joints[joints.length - 1];
  const [px, py] = joints[joints.length - 2];
  const el = Math.hypot(ex - px, ey - py);
  const tip = [ex + ((ex - px) / el) * ew * 0.8, ey + ((ey - py) / el) * ew * 0.8];
  const [sx, sy, sw] = joints[0];
  const [qx, qy] = joints[1];
  const sl = Math.hypot(sx - qx, sy - qy);
  const start = [sx + ((sx - qx) / sl) * sw * 0.8, sy + ((sy - qy) / sl) * sw * 0.8];
  return [start, ...left, tip, ...right];
}
const limb = (cls, joints) => shape(cls, limbOutline(joints));

/** Points moved to (x, y), turned by rot degrees, scaled, and mirrored when flip is −1. */
const place = (pts, x, y, rot = 0, scale = 1, flip = 1) => {
  const [c, d] = [Math.cos((rot * Math.PI) / 180) * scale, Math.sin((rot * Math.PI) / 180) * scale];
  return pts.map(([px, py, ...rest]) => [x + px * c - py * flip * d, y + px * d + py * flip * c, ...rest]);
};

/**
 * A hand with five fingers seen from its back: origin at the wrist, fingers to the right, thumb up.
 * Returns { parts, lines, nails } so that it can be joined with a forearm in one solid().
 */
const HAND = {
  parts: [
    [[-8, -9], [4, -10.5], [18, -12.5], [26, -8], [28, 1], [25, 10], [12, 12], [-8, 9]],
    ...[[[20, -8, 4.3], [35, -10, 4], [48, -10.6, 3.3]], [[22, -2.4, 4.3], [39, -3, 4.1], [54, -2.6, 3.3]], [[22, 3.2, 4.2], [38, 4, 3.9], [51, 5, 3.2]], [[19, 8.6, 3.8], [31, 10.8, 3.4], [41, 12.6, 2.8]]].map(limbOutline),
    limbOutline([[2, -7, 5], [13, -17, 4.7], [25, -22, 3.7]]),
  ],
  lines: [[[27, -5.6], [36, -6.4], [46, -6.8]], [[28, 0.6], [38, 0.7], [49, 1.2]], [[26, 6.2], [33, 7.4], [41, 8.8]], [[8, -10], [15, -12.4]]],
  nails: [[49, -10.8], [55, -2.7], [52, 5.1], [42, 12.8], [26, -22.6]],
};
function handAt(x, y, rot = 0, scale = 1, flip = 1, { arm = null, fingers = true } = {}) {
  const lines = HAND.lines.map((l) => line('skin-line', place(l, x, y, rot, scale, flip)));
  const nails = HAND.nails.map((p) => { const [[a, b]] = place([p], x, y, rot, scale, flip); return `<ellipse class="nail" cx="${n(a)}" cy="${n(b)}" rx="${n(2.3 * scale)}" ry="${n(1.6 * scale)}" transform="rotate(${rot} ${n(a)} ${n(b)})"/>`; });
  return solid('skin', [...(arm ? [limbOutline(arm)] : []), ...HAND.parts.map((p) => place(p, x, y, rot, scale, flip))], { shift: 3 * scale }) + (fingers ? lines.join('') + nails.join('') : '');
}

const at = (x, y, rot, body, scale = 1) => `<g transform="translate(${x} ${y}) rotate(${rot})${scale === 1 ? '' : ` scale(${scale})`}">${body}</g>`;

// ------------------------------------------------------------------ shared parts (drawn around their own origin)
/** Head in profile, facing right; origin at the base of the skull / neck joint, y up is negative. */
const headProfile = (x, y, rot = 0) => at(x, y, rot, [
  solid('skin', [[[-8, 6], [-8, -6], [4, -4], [9, 4], [7, 12], [-6, 13]]]), // neck
  solid('skin', [[[-13, -18], [-9, -32], [3, -37], [13, -31], [15, -23], [19, -16.5], [15.5, -14], [15.5, -8], [9, -1], [-1, -2], [-9, -7]]]),
  solid('beard', [[[1, -14], [6, -11.5], [11, -12.5], [15, -9], [15, -5], [9, 2.5], [1, 0.5], [-4, -8], [-3.5, -16]]]),
  solid('hair', [[[-14.5, -20], [-13.5, -27], [-5, -26], [-3.6, -20], [-5.5, -12], [-9, -7.5], [-13.5, -12]]]),
  solid('skin', [[[-4.6, -17], [-3, -21], [0.6, -20.4], [1.2, -16.4], [-1.2, -12.6], [-3.6, -13.4]]], { shift: 0.6 }),
  solid('cap', [[[-15, -25, 1], [-13.5, -36], [-2, -42], [10, -38], [15.2, -28, 1], [0, -26]]]),
  line('trim', [[-14.6, -27], [0, -28.2], [14.8, -29.6]]),
].join(''));

/** Head seen from the front, without facial features. */
const headFront = (x, y, scale = 1, rot = 0) => at(x, y, rot, [
  shape('skin', [[-7, -2], [7, -2], [8, 13], [-8, 13]]),
  ...[-1, 1].map((k) => shape('skin', [[13 * k, -24], [17 * k, -24], [17.5 * k, -18], [13 * k, -14]])),
  shape('skin', [[-14, -22], [-11, -35], [0, -39], [11, -35], [14, -22], [11, -7], [0, 1], [-11, -7]]),
  shape('beard', [[-13.6, -19], [-10, -14], [0, -13], [10, -14], [13.6, -19], [11.5, -5], [0, 4], [-11.5, -5]]),
  shape('cap', [[-14.5, -27, 1], [-12.5, -37], [0, -43], [12.5, -37], [14.5, -27, 1], [0, -28.5]]),
  line('trim', [[-14.2, -28], [0, -29.6], [14.2, -28]]),
].join(''), scale);

/** Foot flat on the ground, pointing right; origin at the ankle. */
const foot = (x, y, rot = 0) => at(x, y, rot, shape('skin', [[-6, -10], [5, -10], [7, -1], [19, 4], [22, 8.5], [18, 10, 1], [-6, 10, 1], [-8.5, 5]]));
/** Hand with the fingers together, pointing right; origin at the wrist. */
const hand = (x, y, rot = 0, s = 1) => at(x, y, rot, solid('skin', [[[-2, -4.4], [6, -5], [15, -4], [19.5, -0.8], [15, 3], [6, 4.6], [-2, 4.2]], limbOutline([[3, -3, 2], [8, -7, 1.9], [12, -8, 1.5]])], { shift: 1.4 })
  + '<path class="skin-line" d="M9-2.2H17.5M9 .6H18M9 2.9H15" style="stroke-width:1"/>', s);
const cuff = (x, y, rot = 0) => at(x, y, rot, '<rect class="trim-fill" x="-2" y="-6.8" width="3.6" height="13.6" rx="1.4"/>');

const mark = (i, x, y) => `<g class="mark" transform="translate(${x} ${y})"><circle r="10"/>${DIGITS[i]}</g>`;
// Digits as strokes, so the drawings need no font.
const DIGITS = {
  1: '<path d="M-2.4-2.6 1-5V5"/>',
  2: '<path d="M-3.2-2.6C-2.8-6 3.4-6 3.2-2.2 3 .6-2 2.4-3.4 5H3.6"/>',
  3: '<path d="M-3-4C-1-6 3.2-5.4 3-2.6 2.9-.8.8-.3-.8-.3 1.4-.3 3.6.6 3.4 2.6 3.1 5.6-1.6 5.8-3.4 3.6"/>',
  4: '<path d="M1.6 5V-5L-3.8 2.2H4"/>',
};
/** Pointer from a marker to the body part it names. */
const callout = (i, mx, my, tx, ty) => {
  const l = Math.hypot(tx - mx, ty - my);
  const s = [mx + ((tx - mx) / l) * 12, my + ((ty - my) / l) * 12];
  return `<path class="lead" d="M${n(s[0])} ${n(s[1])}L${tx} ${ty}"/><circle class="lead-dot" cx="${tx}" cy="${ty}" r="2.6"/>${mark(i, mx, my)}`;
};
/** Red arrow: the movement that leads into a position. */
const move = (pts, rot) => { const e = pts[pts.length - 1]; return `${line('move', pts)}<path class="move-head" d="M9 0-5-7-5 7Z" transform="translate(${e[0]} ${e[1]}) rotate(${rot})"/>`; };
const arrow = (pts, rot) => { const e = pts[pts.length - 1]; return `${line('arrow', pts)}<path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(${e[0]} ${e[1]}) rotate(${rot})"/>`; };

const kaaba = '<g transform="translate(272 14)"><path class="kaaba" d="M0 6 18 2V32L0 28ZM18 2 32 7V29L18 32Z"/><path class="kaaba-side" d="M18 2 32 7V29L18 32Z"/><path class="trim" d="M0 12.500 18 9 32 13.500"/><path class="trim-fill" d="M22.500 18.500 27 19.500V30L22.500 31Z" style="stroke:none"/></g><path class="arrow" d="M238 32H258"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(260 32)"/>';
const fringe = Array.from({ length: 20 }, (_, i) => `M${n(33.4 - i * 0.7)} ${n(208.600 + i * 0.7)}h-6M${n(286.6 + i * 0.7)} ${n(208.600 + i * 0.7)}h6`).filter((_, i) => i % 3 === 0).join('');
const mat = `<ellipse class="shade" cx="160" cy="223" rx="146" ry="6"/><path class="mat-line" d="${fringe}"/><path class="mat" d="M34 208H286L300 222H20Z"/><path class="mat-in" d="M46 210.5H274L282 219.5H38Z"/><path class="mat-line" d="M46 210.5H274L282 219.5H38Z"/><path class="mat-line" d="${Array.from({ length: 11 }, (_, i) => `M${60 + i * 20} 215l5-2.500 5 2.500-5 2.500Z`).join('')}"/>`;

const STYLE = `<style>
svg{--bg:#eef5f8;--bg2:#cfe3ec;--halo:#dcebf3;--halo2:#b4d3e2;--floor:#b9cfda;--mat-in:#2f66b8;--shade:#14233f;--cloth:#ffffff;--cloth-dark:#cfd9e8;--fold:#a9b8cf;--edge:#33425e;--skin:#f0b98e;--skin-dark:#d68f61;--line:#8a4f2c;--nail:#fbe0cd;--hair:#3a2a22;--hair-dark:#1d1410;--cap:#2a62b8;--cap-dark:#173f80;--gold:#c0912f;--mark:#14336b;--mark-text:#ffffff;--mat:#1f4e96;--water:#2a86d1;--water-light:#a8dbff;--metal:#b9c4d3;--metal-dark:#7f8da3;--move:#d0342c}
svg:target{--bg:#1a2c50;--bg2:#0f1c37;--halo:#26406f;--halo2:#192c52;--floor:#0c172d;--mat-in:#4470bd;--shade:#000;--cloth:#eef2f9;--cloth-dark:#b4c1d8;--fold:#8fa0be;--edge:#0a1222;--skin:#e6ab80;--skin-dark:#bd7a4f;--line:#7a4324;--nail:#f6d5be;--hair:#33251e;--hair-dark:#150e0a;--cap:#6a9df0;--cap-dark:#3f70c4;--gold:#e0bb66;--mark:#f0d38c;--mark-text:#14233f;--mat:#33589c;--water:#62b4f5;--water-light:#c6e8ff;--metal:#a8b5c8;--metal-dark:#6b7a92;--move:#ff8a7a}
path,ellipse,circle,rect{vector-effect:non-scaling-stroke}
path,ellipse,circle,rect,use{stroke-linecap:round;stroke-linejoin:round}
.bg0{stop-color:var(--bg)}.bg1{stop-color:var(--bg2)}.ha0{stop-color:var(--halo)}.ha1{stop-color:var(--halo2)}.floor{fill:var(--floor)}.shade{fill:var(--shade);opacity:.16}.tile{fill:none;stroke:var(--gold);stroke-width:1;opacity:.2}.niche{fill:none;stroke:var(--gold);stroke-width:2.2;opacity:.75}.edge{fill:var(--edge);stroke:var(--edge);stroke-width:2.5}
.cloth,.basin{fill:var(--cloth)}.cloth-dark,.basin-dark{fill:var(--cloth-dark)}.fold{fill:none;stroke:var(--fold);stroke-width:2}
.skin{fill:var(--skin)}.skin-dark{fill:var(--skin-dark)}.skin-line{fill:none;stroke:var(--line);stroke-width:1.5}.nail{fill:var(--nail)}
.hair,.beard{fill:var(--hair)}.hair-dark,.beard-dark{fill:var(--hair-dark)}.cap{fill:var(--cap)}.cap-dark{fill:var(--cap-dark)}
.metal{fill:var(--metal)}.metal-dark{fill:var(--metal-dark)}.pipe{fill:none;stroke:var(--edge);stroke-width:7}
.trim{fill:none;stroke:var(--gold);stroke-width:2.4}.trim-fill{fill:var(--gold);stroke:var(--edge);stroke-width:1}
.mat{fill:var(--mat);stroke:var(--edge);stroke-width:1.6}.mat-in{fill:var(--mat-in)}.mat-line{fill:none;stroke:var(--gold);stroke-width:1.2;opacity:.9}
.kaaba{fill:#141b29}.kaaba-side{fill:#2a3245}
.arrow{fill:none;stroke:var(--gold);stroke-width:3}.arrow-head{fill:var(--gold)}.guide{fill:none;stroke:var(--gold);stroke-width:2.4;stroke-dasharray:2 6}
.move{fill:none;stroke:var(--move);stroke-width:4}.move-head{fill:var(--move)}
.lead{fill:none;stroke:var(--mark);stroke-width:1.6}.lead-dot{fill:var(--mark)}
.mark circle{fill:var(--mark)}.mark path{fill:none;stroke:var(--mark-text);stroke-width:2.2}
.touch{fill:var(--gold);stroke:var(--edge);stroke-width:1.6}
.zone{fill:none;stroke:var(--water);stroke-width:2.6;stroke-dasharray:7 5}
.water{fill:var(--water-light);stroke:var(--water);stroke-width:1.8}.drop{fill:var(--water-light);stroke:var(--water);stroke-width:1.4}
.wipe{fill:none;stroke:var(--water-light);stroke-width:2.6}
</style>`;

const frame = (title, body, { ground = true, qibla = true } = {}) => `<svg id="dark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" role="img" aria-label="${title}">
<title>${title}</title>
${STYLE}
<clipPath id="card"><rect width="320" height="240" rx="18"/></clipPath>
<g clip-path="url(#card)">
<defs><linearGradient id="bg" x2="0" y2="1"><stop class="bg0"/><stop class="bg1" offset="1"/></linearGradient><radialGradient id="ha" cy=".42" r=".72"><stop class="ha0"/><stop class="ha1" offset="1"/></radialGradient>
<pattern id="ti" width="32" height="32" patternUnits="userSpaceOnUse"><path class="tile" d="M16 6 19 13 26 16 19 19 16 26 13 19 6 16 13 13Z"/></pattern></defs>
<rect width="320" height="240" fill="url(#bg)"/><rect width="320" height="240" fill="url(#ti)"/>
<path id="ni" fill="url(#ha)" d="M62 ${ground ? 200 : 262}V112C62 58 118 42 160 10 202 42 258 58 258 112V${ground ? 200 : 262}Z"/><use href="#ni" class="niche" style="fill:none"/>
${ground ? '<path class="floor" d="M0 200H320V240H0Z"/>' : ''}${ground ? mat : ''}${qibla ? kaaba : ''}
${body.join('\n')}
</g>
</svg>
`;

// ------------------------------------------------------------------ prayer positions
const standing = (arms, { back = '' } = {}) => [
  foot(148, 198), foot(156, 199), back,
  shape('cloth', [[143, 73], [157, 74], [168, 88], [171, 112], [171, 150], [175, 190, 1], [155, 193], [134, 190, 1], [137, 150], [138, 118], [134, 92]]),
  line('fold', [[146, 186], [148, 160], [147, 134]]), line('fold', [[163, 187], [162, 162], [163, 142]]),
  headProfile(150, 68), line('trim', [[142.5, 73.5], [150, 77], [158.5, 75]]),
  ...arms,
];

// Sitting on the heels, side view (shared by jalsa and tashahhud): the near leg is the right one, whose foot is upright.
const seated = (arm) => [
  shape('skin', [[92, 186], [101, 180], [106, 188], [102, 203], [96, 207], [90, 200]]), // right foot, upright on its toes
  shape('skin', [[88, 201], [97, 199], [100, 207, 1], [86, 207.5, 1]]),
  shape('cloth', [[124, 101], [137, 101], [149, 114], [152, 138], [152, 160], [178, 172], [196, 184], [199, 200], [188, 207, 1], [102, 207, 1], [100, 192], [106, 170], [111, 146], [113, 118]]),
  line('fold', [[196, 199], [168, 196], [136, 194], [110, 196]]), line('fold', [[150, 162], [136, 168], [122, 180]]),
  headProfile(131, 96), line('trim', [[123.5, 101.5], [131, 105], [139.5, 103]]),
  ...arm,
];

export const PRAYER_ART = {
  qiyam: frame('القيام: الوقوف معتدلًا مستقبل القبلة والنظر إلى موضع السجود', [
    ...standing([limb('cloth', [[150, 88, 9], [147, 112, 8], [152, 132, 6.5]]), hand(153, 138, 80)]),
    '<path class="guide" d="M171 53L246 206"/><circle class="touch" cx="247" cy="209" r="5"/>',
    callout(1, 92, 120, 138, 122), callout(2, 226, 118, 203, 118), callout(3, 104, 186, 146, 203),
  ]),
  takbir: frame('تكبيرة الإحرام: رفع اليدين إلى حذو المنكبين أو حيال الأذنين', [
    ...standing([
      limb('cloth', [[151, 90, 9], [166, 110, 8], [179, 90, 6.5]]), cuff(180.5, 86, -72), hand(181, 82, -84, 1.05),
    ], { back: '' }),
    '<path class="guide" d="M196 51H226M196 80H226"/>', arrow([[212, 108], [212, 92]], -90),
    callout(1, 242, 51, 226, 51), callout(2, 242, 80, 226, 80), callout(3, 222, 140, 186, 74),
  ]),
  qabd: frame('وضع اليد اليمنى على اليسرى في القيام (منظر أمامي)', [
    ...[145, 175].map((cx) => shape('skin', [[cx - 9, 203], [cx - 5, 196], [cx + 5, 196], [cx + 9, 203], [cx + 6, 209], [cx - 6, 209]])),
    shape('cloth', [[150, 74], [170, 74], [190, 84], [194, 110], [191, 150], [196, 192, 1], [160, 196], [124, 192, 1], [129, 150], [126, 110], [130, 84]]),
    line('fold', [[145, 188], [147, 160], [146, 140]]), line('fold', [[175, 188], [173, 160], [174, 140]]),
    line('trim', [[160, 80], [160, 96]]), headFront(160, 68), line('trim', [[150, 75.5], [160, 80], [170, 75.5]]),
    // the worshipper's left arm (viewer's right) lies underneath, the right arm over it
    limb('cloth', [[185, 92, 9], [196, 118, 8.5], [172, 119, 7]]), shape('skin', [[172, 114], [158, 113], [146, 116], [146, 123], [158, 126], [172, 125]]),
    limb('cloth', [[135, 92, 9], [124, 118, 8.5], [146, 114, 7]]), cuff(151, 113, -6), hand(153, 113, 3, 1.15),
    callout(1, 92, 92, 160, 111), callout(2, 232, 122, 180, 120),
  ], { qibla: false }),
  ruku: frame('الركوع: الظهر مستوٍ والرأس حياله واليدان على الركبتين', [
    foot(118, 198), foot(126, 199),
    shape('cloth', [[106, 102], [122, 92], [160, 91], [192, 93], [199, 104], [190, 118], [160, 122], [142, 126], [141, 150], [145, 190, 1], [125, 193], [104, 190, 1], [106, 150], [101, 122]]),
    line('fold', [[116, 186], [118, 160], [115, 134]]), line('fold', [[134, 187], [133, 162], [131, 144]]), line('fold', [[150, 118], [168, 113], [180, 113]]),
    headProfile(200, 104, 78),
    limb('cloth', [[184, 104, 9], [170, 128, 8], [152, 144, 6.5]]), cuff(149, 146, 140), hand(148, 147, 128, 1.05),
    '<path class="guide" d="M96 80H246"/>', move([[196, 34], [222, 44], [236, 68]], 72),
    callout(1, 144, 58, 144, 80), callout(2, 250, 128, 232, 108), callout(3, 192, 164, 148, 156),
  ]),
  itidal: frame('الرفع من الركوع والاعتدال قائمًا', [
    ...standing([limb('cloth', [[150, 88, 9], [147, 114, 8], [150, 136, 6.5]]), hand(151, 142, 84)]),
    move([[216, 132], [226, 104], [214, 74], [190, 56]], 214),
    callout(1, 84, 100, 138, 104), callout(2, 196, 164, 152, 154),
  ]),
  sujud: frame('السجود على الأعضاء السبعة', [
    // toes, shin, raised hips, sloping back; forehead AND nose rest on the mat (y = 208), elbow off the ground
    shape('skin', [[62, 190], [72, 184], [80, 190], [78, 202], [81, 208, 1], [68, 208, 1], [63, 201]]),
    shape('cloth', [[76, 187], [100, 183], [116, 172], [112, 146], [116, 122], [134, 114], [158, 126], [188, 160], [198, 176], [192, 188], [176, 184], [156, 172], [146, 174], [142, 192], [138, 207, 1], [76, 206, 1], [73, 196]]),
    line('fold', [[122, 200], [128, 182], [126, 160]]), line('fold', [[136, 136], [154, 146], [170, 162]]),
    headProfile(204, 185.5, 105),
    limb('cloth', [[184, 168, 8.5], [164, 184, 7.5], [176, 199, 6]]), cuff(179, 202, 30), hand(180, 204, 3, 1.1),
    '<circle class="touch" cx="221" cy="209" r="5"/><circle class="touch" cx="192" cy="210" r="5"/><circle class="touch" cx="132" cy="209" r="5"/><circle class="touch" cx="73" cy="210" r="5"/>',
    callout(1, 272, 180, 226, 206), callout(2, 168, 226, 188, 213), callout(3, 108, 226, 128, 212), callout(4, 44, 178, 69, 206),
    arrow([[150, 202], [150, 184]], -90), move([[196, 74], [226, 98], [238, 134]], 78),
  ]),
  jalsa: frame('الجلوس بين السجدتين مفترشًا', [
    ...seated([limb('cloth', [[131, 116, 9], [134, 142, 8], [156, 160, 6.5]]), cuff(161, 163, 28), hand(163, 164, 24, 1.05)]),
    callout(1, 58, 180, 92, 194), callout(2, 126, 226, 122, 206), callout(3, 214, 142, 176, 166),
  ]),
  tashahhud: frame('الجلوس للتشهد والإشارة بالسبابة', [
    ...seated([limb('cloth', [[131, 116, 9], [134, 142, 8], [156, 158, 6.5]]), cuff(161, 161, 24),
      shape('skin', [[161, 156], [170, 154], [178, 158], [178, 166], [170, 170], [162, 167]]),
      shape('skin', [[172, 154], [184, 152], [195, 150], [196, 153.4], [185, 156.6], [174, 160]]), line('skin-line', [[172, 163], [177, 162]])]),
    '<path class="guide" d="M204 150L246 143"/>',
    callout(1, 218, 118, 193, 150), callout(2, 58, 180, 92, 194), callout(3, 214, 184, 180, 172),
  ]),
  tawarruk: frame('التورك في التشهد الأخير: الجلوس على الأرض وإخراج الرجل اليسرى من تحت اليمنى', [
    at(-24, 0, 0, shape('skin', [[96, 184], [105, 178], [113, 184], [112, 202], [99, 207], [94, 199]]) + shape('skin', [[92, 201], [101, 199], [104, 207, 1], [90, 207.5, 1]])),
    shape('cloth', [[116, 107], [129, 107], [141, 120], [144, 146], [146, 166], [174, 172], [194, 184], [197, 200], [186, 207, 1], [92, 207, 1], [84, 196], [90, 178], [100, 154], [104, 124]]),
    line('fold', [[194, 199], [166, 194], [140, 192]]), line('fold', [[142, 168], [126, 176], [112, 188]]),
    at(140, 204, 4, shape('skin', [[-8, -5], [6, -6], [20, -4], [28, 0], [26, 6], [-8, 6]])), // left foot under the right shin
    headProfile(123, 102, 0), line('trim', [[115.5, 107.5], [123, 111], [131.5, 109]]),
    limb('cloth', [[123, 122, 9], [126, 148, 8], [149, 163, 6.5]]), cuff(154, 166, 24),
    shape('skin', [[154, 161], [163, 159], [171, 163], [171, 171], [163, 175], [155, 172]]), shape('skin', [[165, 159], [177, 157], [188, 155], [189, 158.4], [178, 161.6], [167, 165]]),
    callout(1, 40, 176, 73, 192), callout(2, 186, 226, 160, 209), callout(3, 60, 140, 100, 184),
  ]),
  tasleem: frame('التسليم: الالتفات يمينًا ثم شمالًا (منظر أمامي)', [
    // the worshipper is seen from the front: his right is the viewer's left
    ...[[88, -1], [232, 1]].map(([x, side]) => at(x, 208, 0, [
      shape('cloth', [[-10, -86], [10, -86], [30, -76], [36, -48], [46, -28], [70, -12], [66, 0, 1], [-66, 0, 1], [-70, -12], [-46, -28], [-36, -48], [-30, -76]]),
      line('fold', [[-50, -8], [-20, -16], [-2, -8]]), line('fold', [[50, -8], [20, -16], [2, -8]]), line('trim', [[0, -80], [0, -62]]),
      ...[-1, 1].map((k) => `<g transform="scale(${k} 1)">${limb('cloth', [[25, -68, 9], [34, -42, 8.5], [28, -26, 7]])}${hand(27, -22, 104, 0.9)}</g>`),
      `<g transform="scale(${side} 1)">${headProfile(0, -92)}</g>`, line('trim', [[-9, -85.5], [0, -81], [9, -85.5]]),
    ].join(''), 0.92)),
    arrow([[96, 62], [82, 48], [58, 54]], 155), arrow([[224, 62], [238, 48], [262, 54]], 25),
    mark(1, 36, 66), mark(2, 284, 66),
  ], { qibla: false }),
};

// ------------------------------------------------------------------ wudu steps
const drops = (...ps) => ps.map(([x, y, s = 1]) => `<path class="drop" d="M${x} ${n(y - 7 * s)}C${n(x + 5.6 * s)} ${y} ${n(x + 4 * s)} ${n(y + 5.4 * s)} ${x} ${n(y + 5.4 * s)}S${n(x - 5.6 * s)} ${y} ${x} ${n(y - 7 * s)}Z"/>`).join('');
/** Water bursting on the skin. */
const splash = (x, y, s = 1) => {
  const r = [15, 7, 12, 6.5, 17, 7, 12.5, 6, 15.5, 7, 12, 6.5, 16, 7];
  return `<path class="water" d="${smooth(r.map((v, i) => { const a = (i / r.length) * 2 * Math.PI; return [x + Math.cos(a) * v * s * 1.35, y + Math.sin(a) * v * s * 0.8]; }), true, 0.1)}"/>`;
};
const tap = (x, y, foot) => `<path class="pipe" d="M${x - 26} ${y - 9}V${y - 20}M${x - 40} ${y - 21}H${x - 12}"/>${solid('metal', [[[x - 52, y - 11, 1], [x - 8, y - 11], [x + 7, y - 4], [x + 9, y + 12, 1], [x - 7, y + 12, 1], [x - 9, y + 5], [x - 52, y + 5, 1]]], { k: 0.12 })}`
  + `<path class="water" d="M${x - 4} ${y + 13}C${x - 5} ${y + 30} ${x - 3} ${foot - 20} ${x - 5} ${foot}H${x + 7}C${x + 5} ${foot - 20} ${x + 7} ${y + 30} ${x + 6} ${y + 13}Z"/>`;
const basin = solid('basin', [[[54, 204, 1], [266, 204, 1], [252, 222], [224, 231], [96, 231], [68, 222]]], { k: 0.12 }) + '<path class="water" d="M74 211H246" style="stroke-width:3"/>';
const zone = (pts, k) => `<path class="zone" d="${smooth(pts, true, k)}"/>`;

/** Upper body in profile, facing right (large). Origin: neck. */
const profile = (x, y, scale, { cap = true, wet = false } = {}) => {
  const p = (pts) => place(pts, x, y, 0, scale);
  return [
    solid('skin', [p([[-9, 10], [-9, -6], [4, -4], [9, 4], [9, 14], [-6, 16]])]),
    solid('cloth', [p([[-14, 8], [0, 13], [12, 9], [27, 17], [35, 32], [38, 60, 1], [-44, 60, 1], [-41, 32], [-30, 16]])]),
    line('trim', p([[-13, 9], [0, 13.8], [11, 10]])), line('fold', p([[22, 24], [16, 38], [18, 56]])), line('fold', p([[-26, 26], [-20, 40], [-22, 56]])),
    solid('skin', [p([[-13, -18], [-9, -32], [3, -37], [13, -31], [15, -23], [19, -16.5], [15.5, -14], [16, -11], [14.5, -9.5], [15, -6], [9, -1], [-1, -2], [-9, -7]])]),
    solid('beard', [p([[1, -14], [6, -11.5], [11, -12.5], [14.5, -9], [15, -5], [9, 2.5], [1, 0.5], [-4, -8], [-3.5, -16]])]),
    line('skin-line', p([[11.5, -10.4], [15, -9.8]])),
    solid('hair', [p(cap ? [[-14.5, -20], [-13.5, -27], [-5, -26], [-3.6, -20], [-5.5, -12], [-9, -7.5], [-13.5, -12]] : [[-14.8, -18], [-13.5, -32], [0, -40.5], [11.5, -36.5], [15, -28.5], [9, -29.5], [3, -28], [-2.5, -23], [-4, -15], [-8.5, -7.5], [-13.5, -11]])]),
    solid('skin', [p([[-4.6, -17], [-3, -21], [0.6, -20.4], [1.2, -16.4], [-1.2, -12.6], [-3.6, -13.4]])]), line('skin-line', p([[-2.6, -18.4], [-0.6, -18.2], [-1.2, -15]])),
    cap ? solid('cap', [p([[-15, -25, 1], [-13.5, -36], [-2, -42], [10, -38], [15.2, -28, 1], [0, -26]])]) + line('trim', p([[-14.6, -27], [0, -28.2], [14.8, -29.6]])) : '',
    wet ? line('wipe', p([[-11, -20], [-10, -30], [-1, -36]])) + line('wipe', p([[-7.5, -20], [-6, -29], [3, -34]])) : '',
  ].join('');
};

/** Head and shoulders from the front, without facial features. Origin: chin. */
const front = (x, y, scale) => {
  const p = (pts) => place(pts, x, y, 0, scale);
  return [
    solid('skin', [p([[-9, -4], [9, -4], [10, 12], [0, 17], [-10, 12]])]),
    solid('cloth', [p([[-13, 9], [0, 15], [13, 9], [32, 16], [46, 28], [50, 60, 1], [-50, 60, 1], [-46, 28], [-32, 16]])]), line('trim', p([[-12.5, 9.6], [0, 16], [12.5, 9.6]])), line('trim', p([[0, 16], [0, 30]])),
    line('fold', p([[-30, 26], [-26, 40], [-28, 56]])), line('fold', p([[30, 26], [26, 40], [28, 56]])),
    ...[-1, 1].map((k) => solid('skin', [p([[17 * k, -25], [20.5 * k, -26], [20.5 * k, -19], [17 * k, -14]])])),
    solid('skin', [p([[-17, -22], [-14.5, -36], [0, -42], [14.5, -36], [17, -22], [13, -6], [0, 3], [-13, -6]])]),
    solid('beard', [p([[-17, -21], [-13, -12], [-7, -10.5], [0, -12], [7, -10.5], [13, -12], [17, -21], [14, -4], [0, 6], [-14, -4]])]), line('skin-line', p([[-4, -7], [0, -8], [4, -7]])),
    solid('hair', [p([[-18, -22], [-18, -38], [-8, -48], [8, -48], [18, -38], [18, -22], [14, -31], [5, -36], [-6, -35.5], [-14, -31]])]),
  ].join('');
};

/** The same drawing for the other side of the body: everything but the markers is mirrored. */
const mirrored = (parts, marks) => [`<g transform="translate(320 0) scale(-1 1)">${parts.join('')}</g>`, ...marks.map(([i, mx, my, tx, ty]) => callout(i, 320 - mx, my, 320 - tx, ty))];
const bothSides = (parts, marks) => ({ first: () => [...parts(), ...marks.map((m) => callout(...m))], second: () => mirrored(parts(), marks) });

// The forearm lies across, elbow at the left; the other hand comes from below and rubs it.
const armScene = bothSides(() => [
  tap(238, 40, 96),
  solid('skin', [limbOutline([[160, 262, 17], [158, 214, 15], [158, 178, 14]]), ...[[-20, -2], [-7, -7], [7, -6], [20, 0]].map(([dx, up]) => limbOutline([[158 + dx * 0.7, 176, 7], [158 + dx, 132, 7], [158 + dx * 1.1, 102 + up, 5.6]]))], { shift: 4 }),
  solid('cloth', [[[-6, 20, 1], [34, 26], [58, 60], [74, 98], [60, 122], [26, 128], [-6, 110, 1]]]), line('fold', [[14, 44], [34, 70], [40, 100]]), line('trim', [[29, 125.5], [58, 119], [71, 99]]),
  handAt(222, 134, 3, 1.18, 1, { arm: [[52, 118, 25], [88, 128, 22], [140, 131, 17], [196, 133, 13], [226, 134, 12.5]] }),
  line('skin-line', [[44, 134], [52, 141], [63, 140]]),
  zone([[36, 116], [60, 98], [90, 104], [140, 111], [200, 117], [232, 108], [252, 100], [262, 112], [288, 120], [292, 138], [280, 152], [236, 154], [196, 149], [140, 151], [86, 153], [48, 148], [34, 134]]),
  solid('skin', [limbOutline([[150, 184, 13], [146, 166, 9], [132, 144, 6.6], [122, 130, 5.4]]), limbOutline([[158, 200, 15], [158, 176, 15]])], { shift: 3 }), '<ellipse class="nail" cx="121" cy="129" rx="3.4" ry="2.4" transform="rotate(50 121 129)"/>',
  splash(238, 104, 0.9), drops([98, 172], [206, 176, 1.1], [250, 176], [76, 186, 0.8]),
], [[1, 286, 84, 284, 118], [2, 30, 172, 48, 142]]);

// The foot rests on its heel, toes to the right; the other hand passes its fingers between the toes.
const footScene = bothSides(() => [
  tap(170, 38, 122),
  solid('skin', [[[74, 40, 1], [118, 40, 1], [122, 96], [140, 124], [178, 142], [216, 158], [226, 172], [222, 188], [196, 194], [150, 188], [112, 194], [82, 194], [70, 178], [72, 146], [78, 100]],
    ...[[232, 163, 9.5], [230, 175, 7], [225, 184, 6], [217, 190, 5.5]].map(([cx, cy, r]) => limbOutline([[cx - 14, cy - 1, r], [cx, cy, r], [cx + 4, cy + 0.6, r * 0.92]]))], { shift: 5 }),
  line('skin-line', [[216, 168], [226, 169], [236, 171]]), line('skin-line', [[214, 180], [224, 180], [232, 181]]), line('skin-line', [[208, 188], [218, 187.5], [226, 188]]), '<ellipse class="nail" cx="240" cy="159" rx="3.8" ry="2.6" transform="rotate(30 240 159)"/>',
  line('skin-line', [[92, 132], [102, 128], [110, 134], [108, 146], [96, 148]]),
  solid('cloth', [[[60, -4, 1], [132, -4, 1], [130, 40], [128, 58], [96, 64], [64, 58], [62, 40]]]), line('trim', [[65, 57], [96, 63], [127, 57]]), line('fold', [[82, 8], [80, 28], [84, 48]]),
  zone([[74, 100], [122, 98], [140, 122], [180, 140], [220, 152], [244, 158], [244, 174], [228, 194], [196, 198], [150, 192], [110, 198], [78, 198], [66, 178], [68, 146]]),
  handAt(296, 158, 172, 1.06, -1, { arm: [[346, 150, 17], [318, 154, 14], [292, 158, 11]] }),
  splash(171, 132, 1), drops([140, 212], [186, 214, 1.1], [214, 212], [60, 206, 0.8]),
], [[1, 36, 132, 92, 140], [2, 272, 112, 238, 158], [3, 34, 192, 72, 184]]);

export const WUDU_ART = {
  niyyah: frame('النية في القلب ثم التسمية', [
    profile(150, 142, 2.3),
    '<circle cx="168" cy="196" r="20" style="fill:var(--bg);stroke:var(--edge);stroke-width:1.6"/><path class="trim-fill" d="M168 209C153 198 152 186 160 184 164 183 167 186 168 190 169 186 172 183 176 184 184 186 183 198 168 209Z"/>',
    '<path class="arrow" d="M206 114Q214 120 206 126M215 106Q229 120 215 134"/>',
    callout(1, 262, 196, 189, 196), callout(2, 262, 120, 226, 120),
  ], { ground: false, qibla: false }),
  hands: frame('غسل الكفين ثلاثًا', [
    basin, tap(168, 38, 92),
    handAt(118, 140, -4, 1.6, 1, { arm: [[-14, 164, 24], [40, 154, 21], [84, 146, 17], [124, 140, 15.5]] }),
    handAt(222, 118, 171, 1.6, -1, { arm: [[340, 92, 24], [290, 102, 21], [254, 110, 17], [216, 119, 15.5]] }),
    splash(168, 100, 1.25), drops([128, 184, 1.1], [160, 192], [196, 184, 1.2], [226, 172]),
    callout(1, 62, 86, 132, 116), callout(2, 280, 160, 236, 126),
  ], { ground: false, qibla: false }),
  mouth: frame('المضمضة ثلاثًا', [
    profile(118, 142, 2.7),
    solid('cloth', [limbOutline([[300, 262, 34], [276, 214, 28], [262, 190, 24]])]), line('trim', [[240, 196], [262, 178], [284, 180]]),
    // the right hand, cupped under the mouth, thumb on the near side
    solid('skin', [limbOutline([[262, 192, 17], [242, 164, 14], [228, 146, 13]]), [[240, 158], [232, 132], [208, 118], [184, 112], [168, 108], [165, 113], [172, 124], [186, 140], [206, 156], [226, 166]], limbOutline([[226, 138, 7], [208, 122, 6], [194, 106, 4.6]])], { shift: 5 }),
    line('skin-line', [[176, 122], [196, 134], [216, 140]]), line('skin-line', [[184, 134], [200, 145], [216, 150]]), '<ellipse class="nail" cx="193" cy="104" rx="3" ry="2.2" transform="rotate(50 193 104)"/>',
    '<path class="water" d="M168 109Q182 118 200 119 188 109 176 105 170 105 168 109Z"/>',
    drops([176, 146], [190, 166, 1.1], [168, 172, 0.9]),
    callout(1, 226, 68, 164, 112), callout(2, 286, 128, 236, 146),
  ], { ground: false, qibla: false }),
  nose: frame('الاستنشاق باليمين والاستنثار باليسار ثلاثًا', [
    profile(118, 142, 2.7),
    solid('cloth', [limbOutline([[312, 250, 34], [286, 196, 28], [270, 168, 24]])]), line('trim', [[250, 176], [270, 156], [292, 156]]),
    // the left hand: thumb and index finger at the nostrils, the others folded
    solid('skin', [limbOutline([[270, 170, 17], [250, 142, 14], [236, 124, 13]]), [[222, 104], [244, 104], [256, 120], [250, 142], [230, 146], [216, 130]], limbOutline([[232, 110, 8], [206, 96, 6.6], [178, 95, 5.4]]), limbOutline([[226, 132, 8], [204, 124, 6.8], [178, 106, 5.4]]), limbOutline([[236, 134, 8], [218, 140, 7], [214, 130, 5.5]]), limbOutline([[242, 142, 7.5], [226, 149, 6.5], [221, 140, 5]])], { shift: 4 }),
    line('skin-line', [[214, 133], [224, 134], [234, 130]]), line('skin-line', [[222, 143], [232, 142], [240, 138]]), '<ellipse class="nail" cx="178" cy="93" rx="3.4" ry="2.2"/><ellipse class="nail" cx="178" cy="107" rx="3.2" ry="2.2" transform="rotate(40 178 107)"/>',
    drops([184, 124], [174, 140, 1.1], [190, 152], [170, 162, 0.8]),
    callout(1, 212, 52, 172, 92), callout(2, 290, 104, 254, 120),
  ], { ground: false, qibla: false }),
  face: frame('غسل الوجه من منابت الشعر إلى الذقن ومن الأذن إلى الأذن', [
    front(160, 168, 2.5),
    zone([[118, 112], [124, 80], [160, 70], [196, 80], [202, 112], [194, 152], [160, 182], [126, 152]]),
    ...[-1, 1].map((k) => solid('cloth', [limbOutline([[160 + k * 150, 262, 32], [160 + k * 118, 226, 27], [160 + k * 100, 208, 23]])]) + line('trim', [[160 + k * 118, 192], [160 + k * 96, 204], [160 + k * 82, 222]])
      + handAt(160 + k * 74, 176, k === 1 ? -112 : -68, 1.36, k, { arm: [[160 + k * 104, 212, 17], [160 + k * 88, 194, 14.5], [160 + k * 72, 172, 13]] })),
    drops([84, 96], [96, 72, 0.9], [236, 96], [224, 70, 0.9], [160, 206, 1.1]),
    '<path class="arrow" d="M160 82V168"/><path class="arrow-head" d="M8 0-4-6-4 6Z" transform="translate(160 80) rotate(-90)"/><path class="arrow-head" d="M8 0-4-6-4 6Z" transform="translate(160 172) rotate(90)"/>',
    callout(1, 250, 34, 178, 74), callout(2, 160, 224, 160, 184), callout(3, 44, 122, 109, 114),
  ], { ground: false, qibla: false }),
  'arm-right': frame('غسل اليد اليمنى إلى المرفق', armScene.first(), { ground: false, qibla: false }),
  'arm-left': frame('غسل اليد اليسرى إلى المرفق', armScene.second(), { ground: false, qibla: false }),
  head: frame('مسح الرأس مرة واحدة باليدين: من مقدمه إلى قفاه ثم الرجوع', [
    // far hand behind the head, then the head, then the near arm
    handAt(196, 74, 196, 1.1, -1),
    profile(138, 168, 2.6, { cap: false, wet: true }),
    solid('cloth', [limbOutline([[222, 236, 30], [262, 196, 27], [268, 168, 23]])]), line('trim', [[246, 164], [268, 158], [290, 166]]), line('fold', [[236, 226], [256, 204]]),
    handAt(222, 96, 212, 1.42, -1, { arm: [[268, 170, 17], [256, 132, 15], [222, 98, 13]] }),
    move([[196, 26], [150, 16], [104, 34], [82, 74]], 112), move([[64, 104], [58, 62], [82, 24]], -58),
    callout(1, 268, 44, 178, 66), callout(2, 44, 148, 104, 132),
  ], { ground: false, qibla: false }),
  ears: frame('مسح الأذنين: السبابة في باطن الأذن والإبهام على ظاهرها', [
    solid('skin', [[[-10, 250, 1], [-10, 10, 1], [330, 10, 1], [330, 250, 1]]], { shift: 0 }),
    solid('hair', [[[-10, -10, 1], [330, -10, 1], [330, 40], [250, 46], [200, 40], [150, 34], [104, 62], [86, 110], [88, 170], [70, 210], [30, 250, 1], [-10, 250, 1]]], { shift: 6 }),
    solid('skin', [[[172, 44], [132, 54], [108, 88], [106, 132], [124, 170], [150, 192], [178, 176], [188, 148], [208, 122], [212, 82]]], { shift: 6 }),
    line('skin-line', [[186, 68], [152, 66], [128, 94], [126, 132], [140, 164]]), line('skin-line', [[180, 92], [158, 90], [146, 112], [150, 136], [168, 146]]), line('skin-line', [[166, 108], [160, 118], [166, 128]]),
    zone([[172, 38], [126, 48], [100, 86], [98, 134], [118, 176], [150, 200], [184, 180], [196, 150], [216, 124], [220, 80]]),
    solid('skin', [limbOutline([[330, 260, 40], [292, 214, 32], [268, 186, 28]]), limbOutline([[264, 170, 13], [226, 140, 11], [178, 118, 8.5]]), limbOutline([[256, 210, 15], [204, 226, 13], [150, 214, 11], [112, 184, 9]]), limbOutline([[284, 164, 13], [254, 152, 12], [250, 172, 10]]), limbOutline([[296, 178, 12], [272, 170, 11], [264, 188, 9]])], { shift: 6 }),
    line('skin-line', [[246, 176], [262, 178], [276, 168]]), line('skin-line', [[260, 192], [274, 192], [288, 182]]), '<ellipse class="nail" cx="178" cy="115" rx="5.5" ry="3.4" transform="rotate(24 178 115)"/><ellipse class="nail" cx="110" cy="182" rx="5" ry="3.4" transform="rotate(42 110 182)"/>',
    move([[86, 190], [76, 130], [98, 62]], -64),
    callout(1, 262, 78, 178, 112), callout(2, 44, 214, 104, 190),
  ], { ground: false, qibla: false }),
  'foot-right': frame('غسل الرجل اليمنى إلى الكعبين', footScene.first(), { ground: false, qibla: false }),
  'foot-left': frame('غسل الرجل اليسرى إلى الكعبين', footScene.second(), { ground: false, qibla: false }),
  dhikr: frame('الذكر بعد الوضوء', [
    profile(136, 142, 2.3), drops([74, 92], [88, 62, 1.1], [66, 124, 0.9], [206, 60, 0.9]),
    '<path class="arrow" d="M192 114Q200 120 192 126M201 106Q215 120 201 134"/>',
    '<path class="trim-fill" d="M262 42l6 10.5 11.8-2.5-2.5 11.8 10.5 6-10.5 6 2.5 11.8-11.8-2.5-6 10.5-6-10.5-11.8 2.5 2.5-11.8-10.5-6 10.5-6-2.5-11.8 11.8 2.500Z"/>',
    callout(1, 262, 120, 212, 120),
  ], { ground: false, qibla: false }),
};
