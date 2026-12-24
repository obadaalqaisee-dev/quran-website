// Educational illustrations: ten prayer positions and nine wudu steps. Original vector drawings made for this
// project (no third-party art). Used by scripts/generate_artwork.mjs, which writes them to assets/img/.
//
// Conventions
//   * One visual language: a faceless worshipper in an ankle-length thobe and cap, on a prayer mat, in profile
//     facing the qibla (to the right). Front views are used only where a profile cannot show the point.
//   * Numbered gold markers match the numbered legend that the page shows under the drawing (translated HTML,
//     data in assets/js/data/prayer-lessons.js and wudu-steps.js). No text is baked into the drawings.
//   * Light and dark: `file.svg` is the light drawing, `file.svg#dark` the dark one (same file, :target).
//   * Washed areas in the wudu drawings are tinted water-blue; wiped areas are hatched.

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
const shape = (cls, pts, k) => `<path class="${cls}" d="${smooth(pts, true, k)}"/>`;
const line = (cls, pts, k) => `<path class="${cls}" d="${smooth(pts, false, k)}"/>`;

/** A tapered limb along joints: [[x, y, halfWidth], …], with rounded ends. */
function limb(cls, joints) {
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
  return shape(cls, [start, ...left, tip, ...right]);
}

const at = (x, y, rot, body, scale = 1) => `<g transform="translate(${x} ${y}) rotate(${rot})${scale === 1 ? '' : ` scale(${scale})`}">${body}</g>`;

// ------------------------------------------------------------------ shared parts (drawn around their own origin)
/** Head in profile, facing right; origin at the base of the skull / neck joint, y up is negative. */
const headProfile = (x, y, rot = 0) => at(x, y, rot, [
  shape('skin', [[-8, 6], [-8, -6], [4, -4], [9, 4], [7, 12], [-6, 13]]), // neck
  shape('skin', [[-13, -18], [-9, -32], [3, -37], [13, -31], [15, -22], [18.5, -16.5], [15.5, -14], [15, -8], [9, -1], [-1, -2], [-9, -7]]),
  shape('beard', [[1, -12], [6, -11], [15, -11.5], [15, -6], [9, 2], [1, 0], [-4, -8], [-3, -15]]),
  '<ellipse class="skin-line" cx="-1.5" cy="-16.5" rx="2.8" ry="4"/>',
  shape('hair', [[-14, -20], [-13.5, -26], [-5, -25], [-4.5, -19], [-6, -12], [-9, -7.5], [-13, -12]]),
  shape('cap', [[-14.5, -25, 1], [-13, -35], [-2, -41], [10, -37], [14.8, -27.5, 1], [0, -26]]),
  line('trim', [[-14, -26.2], [0, -27.4], [14.3, -28.6]]),
].join(''));

/** Head seen from the front, without facial features. */
const headFront = (x, y, scale = 1, rot = 0) => at(x, y, rot, [
  shape('skin', [[-7, -2], [7, -2], [8, 13], [-8, 13]]),
  '<ellipse class="skin" cx="-14.5" cy="-19" rx="3" ry="4.6"/><ellipse class="skin" cx="14.5" cy="-19" rx="3" ry="4.6"/>',
  shape('skin', [[-14, -22], [-11, -35], [0, -39], [11, -35], [14, -22], [11, -7], [0, 1], [-11, -7]]),
  shape('beard', [[-13.6, -19], [-10, -14], [0, -13], [10, -14], [13.6, -19], [11.5, -5], [0, 4], [-11.5, -5]]),
  shape('cap', [[-14.5, -27, 1], [-12.5, -37], [0, -43], [12.5, -37], [14.5, -27, 1], [0, -28.5]]),
  line('trim', [[-14.2, -28], [0, -29.6], [14.2, -28]]),
].join(''), scale);

/** Foot flat on the ground, pointing right; origin at the ankle. */
const foot = (x, y, rot = 0) => at(x, y, rot, shape('skin', [[-6, -10], [5, -10], [7, -1], [19, 4], [22, 8.5], [18, 10, 1], [-6, 10, 1], [-8.5, 5]]));
/** Hand with the fingers together, pointing right; origin at the wrist. */
const hand = (x, y, rot = 0, s = 1) => at(x, y, rot, shape('skin', [[-2, -4.4], [6, -5], [15, -4], [19.5, -0.8], [15, 3], [6, 4.6], [-2, 4.2]]) + shape('skin', [[3, -3], [8, -8.4], [11, -7.8], [9, -3]]), s);
const cuff = (x, y, rot = 0) => at(x, y, rot, '<rect class="trim-fill" x="-2" y="-6.6" width="3.4" height="13.2" rx="1.4"/>');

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
/** Water tint over a washed part (one group, so overlapping shapes do not darken each other). */
const washed = (...parts) => `<g class="washed">${parts.join('')}</g>`;
const arrow = (pts, rot) => { const e = pts[pts.length - 1]; return `${line('arrow', pts)}<path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(${e[0]} ${e[1]}) rotate(${rot})"/>`; };

const kaaba = '<g transform="translate(276 20)"><rect class="kaaba" width="24" height="24" rx="2"/><path class="trim" d="M0 8H24"/></g><path class="arrow" d="M240 32H262"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(264 32)"/>';
const mat = '<path class="mat" d="M34 208H286L300 222H20Z"/><path class="mat-line" d="M42 212H278M31 218H289"/>';

const STYLE = `<style>
svg{--bg:#f4eee0;--halo:#eae1cc;--cloth:#fffefa;--fold:#c9d3e2;--edge:#41597f;--skin:#d9a47c;--skin-edge:#99603e;--hair:#4a352a;--cap:#1f4e96;--gold:#b08d3c;--mark:#14336b;--mat:#1f4e96;--water:#2f7fc4;--wash:#a9d6f5;--metal:#8f9db3}
svg:target{--bg:#14203a;--halo:#1c2c4d;--cloth:#e6eaf2;--fold:#a3b1c9;--edge:#0c1528;--skin:#cf9a72;--skin-edge:#7a4a30;--hair:#33241c;--cap:#5d8fe0;--gold:#d4b46a;--mark:#e8c97f;--mat:#33589c;--water:#69b1ee;--wash:#7fbdea;--metal:#8391ab}
path,ellipse,circle,rect{vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}
.bg{fill:var(--bg)}.halo{fill:var(--halo)}
.cloth{fill:var(--cloth);stroke:var(--edge);stroke-width:1.6}.fold{fill:none;stroke:var(--fold);stroke-width:2}
.shade{fill:var(--fold);opacity:.45}
.skin{fill:var(--skin);stroke:var(--skin-edge);stroke-width:1.3}.skin-line{fill:none;stroke:var(--skin-edge);stroke-width:1.3}
.hair,.beard{fill:var(--hair)}.cap{fill:var(--cap);stroke:var(--edge);stroke-width:1.2}
.trim{fill:none;stroke:var(--gold);stroke-width:2.2}.trim-fill{fill:var(--gold)}
.mat{fill:var(--mat)}.mat-line{fill:none;stroke:var(--gold);stroke-width:1.6;opacity:.8}
.kaaba{fill:#141b29;stroke:var(--gold);stroke-width:.8}
.arrow{fill:none;stroke:var(--gold);stroke-width:3}.arrow-head{fill:var(--gold)}.guide{fill:none;stroke:var(--gold);stroke-width:2.2;stroke-dasharray:2 6}
.lead{fill:none;stroke:var(--mark);stroke-width:1.4}.lead-dot{fill:var(--mark)}
.mark circle{fill:var(--mark)}.mark path{fill:none;stroke:var(--bg);stroke-width:2}
.touch{fill:var(--gold);stroke:var(--bg);stroke-width:1.6}
.wash{fill:var(--wash)}.washed{opacity:.78}.ring{fill:none;stroke:var(--mark);stroke-width:2.2}.water{fill:none;stroke:var(--water);stroke-width:3.4}.drop{fill:var(--water)}
.wipe{fill:none;stroke:var(--water);stroke-width:2.4;opacity:.85}
.metal{fill:var(--metal);stroke:var(--edge);stroke-width:1.4}.basin{fill:var(--cloth);stroke:var(--edge);stroke-width:1.6}
</style>`;

const frame = (title, body, { ground = true, qibla = true } = {}) => `<svg id="dark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" role="img" aria-label="${title}">
<title>${title}</title>
${STYLE}
<rect class="bg" width="320" height="240" rx="18"/>
<circle class="halo" cx="160" cy="118" r="98"/>
${ground ? mat : ''}${qibla ? kaaba : ''}
${body.join('\n')}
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
    foot(147, 198, 0).replace('<g ', '<g opacity="0" '),
    '<ellipse class="skin" cx="145" cy="203" rx="9" ry="6"/><ellipse class="skin" cx="175" cy="203" rx="9" ry="6"/>',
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
    '<path class="guide" d="M96 80H246"/>',
    callout(1, 144, 58, 144, 80), callout(2, 250, 128, 232, 108), callout(3, 192, 164, 148, 156),
  ]),
  itidal: frame('الرفع من الركوع والاعتدال قائمًا', [
    ...standing([limb('cloth', [[150, 88, 9], [147, 114, 8], [150, 136, 6.5]]), hand(151, 142, 84)]),
    arrow([[106, 150], [106, 92]], -90),
    callout(1, 80, 120, 100, 120), callout(2, 196, 164, 152, 154),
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
    arrow([[150, 202], [150, 184]], -90),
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
const tap = (x, y) => `<path class="metal" d="M${x - 46} ${y - 8}H${x - 4}Q${x + 8} ${y - 8} ${x + 8} ${y + 4}V${y + 12}H${x - 6}V${y + 6}H${x - 46}Z"/><path class="metal" d="M${x - 28} ${y - 8}V${y - 18}M${x - 40} ${y - 20}H${x - 16}" style="fill:none;stroke-width:5"/>`;
const drops = (...ps) => ps.map(([x, y]) => `<path class="drop" d="M${x} ${y - 6}C${x + 5} ${y} ${x + 3.6} ${y + 5} ${x} ${y + 5}S${x - 5} ${y} ${x} ${y - 6}Z"/>`).join('');
const stream = (x, y1, y2) => `<path class="water" d="M${x} ${y1}V${y2}M${x + 4.5} ${y1}V${y2 - 3}"/>`;
const basin = '<path class="basin" d="M60 200H260Q254 226 226 226H94Q66 226 60 200Z"/><path class="water" d="M76 207H244" style="opacity:.6"/>';

// Large open hand (palm side), pointing right; origin at the wrist.
const bigHand = (cls) => shape(cls, [[-6, -15], [14, -18], [34, -19], [60, -21], [65, -17], [60, -13], [42, -11], [68, -10], [73, -6], [68, -2], [44, -2], [68, 0], [72, 4], [67, 8], [44, 6], [58, 9], [61, 13], [56, 16], [34, 16], [14, 16], [-6, 14]], 0.12)
  + shape(cls, [[10, -15], [20, -29], [32, -36], [38, -32], [33, -24], [30, -16]]);
// Large head in profile / front for close-ups (the same head as the prayer figure, enlarged).
const bust = (scale, x, y, { wet = '' } = {}) => at(x, y, 0, [
  shape('cloth', [[-12, 7], [10, 8], [26, 17], [32, 40, 1], [-34, 40, 1], [-27, 16]]), headProfile(0, 0), line('trim', [[-9, 7.6], [0, 11.5], [10, 9]]), wet,
].join(''), scale);

const armShape = (cls) => shape(cls, [[70, 116], [108, 112], [150, 118], [196, 126], [196, 146], [150, 154], [108, 156], [70, 152]], 0.14);

export const WUDU_ART = {
  niyyah: frame('النية في القلب ثم التسمية', [
    bust(2.4, 156, 144),
    '<circle class="halo" cx="172" cy="196" r="19" style="opacity:.9"/><path class="trim-fill" d="M172 208C158 198 157 187 164 185 168 184 171 187 172 190 173 187 176 184 180 185 187 187 186 198 172 208Z"/>',
    '<path class="arrow" d="M212 112Q220 118 212 124M221 105Q234 118 221 131"/>',
    callout(1, 248, 196, 192, 196), callout(2, 260, 118, 232, 118),
  ], { ground: false, qibla: false }),
  hands: frame('غسل الكفين ثلاثًا', [
    basin, tap(170, 52), stream(169, 66, 112),
    at(112, 146, -8, limb('cloth', [[-60, 6, 17], [-30, 2, 16], [-8, 0, 15]]) + bigHand('skin') + washed(bigHand('wash'))),
    at(214, 128, 172, limb('cloth', [[-60, 6, 17], [-30, 2, 16], [-8, 0, 15]]) + bigHand('skin') + washed(bigHand('wash'))),
    drops([150, 180], [172, 188], [188, 178]),
    callout(1, 92, 100, 146, 128), callout(2, 262, 168, 214, 142),
  ], { ground: false, qibla: false }),
  mouth: frame('المضمضة والاستنشاق والاستنثار ثلاثًا', [
    bust(2.8, 128, 142),
    washed('<ellipse class="wash" cx="168" cy="110" rx="9" ry="7"/><ellipse class="wash" cx="174" cy="95" rx="8" ry="7"/>'),
    // cupped right hand bringing water to the mouth and nose
    limb('cloth', [[262, 220, 20], [246, 190, 18], [232, 164, 15]]),
    shape('skin', [[240, 152], [230, 134], [212, 122], [192, 117], [182, 112], [179, 117], [184, 128], [198, 142], [212, 158], [226, 164]]),
    '<path class="drop" d="M186 116Q206 114 222 132 208 136 196 130Z" style="opacity:.75"/>', line('skin-line', [[196, 132], [208, 138], [222, 138]]),
    drops([184, 144], [194, 160], [178, 166]),
    callout(1, 222, 70, 176, 109), callout(2, 196, 46, 178, 92),
  ], { ground: false, qibla: false }),
  face: frame('غسل الوجه من منابت الشعر إلى الذقن ومن الأذن إلى الأذن', [
    // front view, cap removed so that the hairline is visible
    shape('cloth', [[128, 190], [192, 190], [226, 206], [240, 232, 1], [80, 232, 1], [94, 206]]),
    shape('skin', [[140, 164], [180, 164], [184, 198], [160, 206], [136, 198]]),
    '<ellipse class="skin" cx="112" cy="116" rx="9" ry="15"/><ellipse class="skin" cx="208" cy="116" rx="9" ry="15"/>',
    shape('hair', [[110, 104], [116, 58], [160, 38], [204, 58], [210, 104], [196, 92], [160, 78], [124, 92]]),
    shape('skin', [[115, 106], [128, 76], [160, 68], [192, 76], [205, 106], [196, 150], [160, 178], [124, 150]]),
    shape('beard', [[116, 124], [130, 138], [160, 140], [190, 138], [204, 124], [195, 156], [160, 184], [125, 156]]),
    '<path class="skin-line" d="M150 150Q160 146 170 150"/>',
    washed(shape('wash', [[115, 106], [128, 76], [160, 68], [192, 76], [205, 106], [197, 152], [160, 184], [123, 152]])),
    '<path class="guide" d="M160 66V186M112 112H208"/>',
    '<path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(160 72) rotate(-90)"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(160 178) rotate(90)"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(201 112)"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(119 112) rotate(180)"/>',
    callout(1, 236, 48, 166, 69), callout(2, 238, 176, 168, 182), callout(3, 58, 112, 104, 112),
  ], { ground: false, qibla: false }),
  arms: frame('غسل اليدين إلى المرفقين، اليمنى ثم اليسرى', [
    basin, tap(150, 44), stream(149, 58, 114),
    // upper arm in the rolled-up sleeve, elbow at the left, fingertips at the right
    limb('cloth', [[40, 62, 25], [52, 96, 24], [60, 118, 22]]),
    shape('skin', [[42, 118], [62, 108], [84, 112], [120, 118], [160, 124], [204, 128], [206, 150], [160, 154], [118, 158], [78, 160], [52, 154], [42, 138]], 0.14),
    at(208, 140, 2, bigHand('skin')),
    washed(shape('wash', [[42, 128], [62, 108], [84, 112], [120, 118], [160, 124], [204, 128], [206, 150], [160, 154], [118, 158], [78, 160], [52, 154], [42, 140]], 0.14), at(208, 140, 2, bigHand('wash'))),
    '<path class="guide" d="M56 172H282"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(56 172) rotate(180)"/><path class="arrow-head" d="M7 0-4-5.5-4 5.5Z" transform="translate(280 172)"/>',
    drops([130, 186], [186, 190]),
    callout(1, 280, 100, 266, 132), callout(2, 24, 176, 50, 146),
  ], { ground: false, qibla: false }),
  head: frame('مسح الرأس مرة واحدة: من مقدمه إلى قفاه ثم الرجوع', [
    at(150, 156, 0, [
      shape('cloth', [[-12, 7], [10, 8], [26, 17], [32, 40, 1], [-34, 40, 1], [-27, 16]]),
      shape('skin', [[-8, 6], [-8, -6], [4, -4], [9, 4], [7, 12], [-6, 13]]),
      shape('skin', [[-13, -18], [-9, -32], [3, -37], [13, -31], [15, -22], [18.5, -16.5], [15.5, -14], [15, -8], [9, -1], [-1, -2], [-9, -7]]),
      shape('beard', [[1, -12], [6, -11], [15, -11.5], [15, -6], [9, 2], [1, 0], [-4, -8], [-3, -15]]),
      shape('hair', [[-14.5, -18], [-13, -32], [0, -39.5], [11, -35.5], [14, -28.5], [6, -27.5], [-3, -23], [-5, -14], [-9, -7], [-13, -11]]),
      '<ellipse class="skin" cx="-1.5" cy="-16.5" rx="2.8" ry="4"/>',
    ].join(''), 2.7),
    '<path class="wipe" d="M116 116Q112 70 148 58M126 126Q122 82 160 64M136 104Q138 82 170 72"/>',
    // the hand on the front of the head
    limb('cloth', [[270, 176, 19], [262, 136, 17], [238, 104, 14]]), shape('skin', [[244, 96], [226, 78], [204, 60], [180, 47], [158, 45], [154, 51], [172, 57], [188, 68], [204, 84], [214, 100], [230, 110]]),
    arrow([[176, 32], [134, 30], [100, 62], [92, 112]], 96), arrow([[74, 126], [76, 76], [106, 36]], -46),
    callout(1, 210, 30, 184, 48), callout(2, 58, 158, 112, 134),
  ], { ground: false, qibla: false }),
  ears: frame('مسح الأذنين: السبابة في باطن الأذن والإبهام على ظاهرها', [
    shape('hair', [[60, 40], [120, 24], [190, 34], [214, 62], [168, 58], [130, 76], [108, 120], [84, 150], [56, 120]]),
    shape('skin', [[168, 48], [128, 58], [106, 92], [104, 134], [122, 172], [150, 190], [178, 172], [186, 146], [206, 120], [210, 82]]),
    line('skin-line', [[178, 72], [146, 72], [124, 98], [122, 134], [136, 164]]), line('skin-line', [[176, 96], [154, 94], [144, 114], [148, 138], [166, 146]]),
    washed(shape('wash', [[168, 48], [128, 58], [106, 92], [104, 134], [122, 172], [150, 190], [178, 172], [186, 146], [206, 120], [210, 82]])),
    // hand from below: index finger inside, thumb behind
    limb('cloth', [[250, 236, 26], [240, 222, 24]]),
    shape('skin', [[256, 206], [246, 172], [222, 148], [196, 128], [172, 112], [165, 119], [180, 138], [198, 158], [184, 178], [154, 190], [118, 186], [98, 172], [91, 179], [106, 200], [146, 212], [184, 212], [216, 222]]),
    line('skin-line', [[222, 148], [236, 156], [250, 160]]), line('skin-line', [[198, 158], [210, 170], [216, 186]]),
    arrow([[112, 156], [98, 120], [110, 74]], -62),
    callout(1, 246, 84, 172, 114), callout(2, 52, 196, 96, 176),
  ], { ground: false, qibla: false }),
  feet: frame('غسل الرجلين إلى الكعبين، اليمنى ثم اليسرى', [
    basin, tap(196, 48), stream(195, 62, 146),
    ...['skin', 'wash'].map((cls) => (cls === 'wash' ? washed : String)(shape(cls, [[cls === 'wash' ? 95 : 92, cls === 'wash' ? 112 : 64, 1], [cls === 'wash' ? 135 : 134, cls === 'wash' ? 112 : 64, 1], [138, 120], [160, 138], [204, 148], [240, 160], [252, 172], [246, 184], [226, 188, 1], [104, 188, 1], [88, 176], [88, 152], [94, 128]]))),
    shape('cloth', [[80, 34, 1], [146, 34, 1], [146, 74], [112, 80], [80, 74]]), line('trim', [[81, 72], [112, 78], [145, 72]]),
    '<ellipse class="ring" cx="116" cy="138" rx="9" ry="9.5"/>',
    line('skin-line', [[222, 178], [232, 174], [246, 176]]), line('skin-line', [[214, 184], [220, 178], [230, 180]]),
    '<path class="guide" d="M70 112H158"/>', drops([176, 200], [150, 198]),
    callout(1, 52, 140, 106, 138), callout(2, 280, 140, 240, 170), callout(3, 58, 186, 92, 178),
  ], { ground: false, qibla: false }),
  dhikr: frame('الذكر بعد الوضوء', [
    bust(2.4, 146, 144), drops([84, 92], [96, 66], [74, 122]),
    '<path class="arrow" d="M202 112Q210 118 202 124M211 105Q224 118 211 131"/>',
    '<path class="trim" d="M262 60l5.4 9.4 10.6-2.2-2.2 10.6 9.4 5.4-9.4 5.4 2.2 10.6-10.6-2.2-5.4 9.4-5.4-9.4-10.6 2.2 2.2-10.6-9.4-5.4 9.4-5.4-2.2-10.6 10.6 2.2Z"/>',
    callout(1, 252, 134, 222, 118),
  ], { ground: false, qibla: false }),
};
