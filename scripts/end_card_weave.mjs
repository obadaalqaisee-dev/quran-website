// The second closing screen («weave»), used by scripts/end_card.mjs --design weave. Quiet and in order: a fine lattice of
// eight-pointed stars appears, an arch is drawn in one line, the letters come out of the shade, and the # of «oba#da» is woven
// from four threads. No flashes, sparks or shaking: it follows recitations and reminders.
export const WEAVE = { name: 'dev by oba#da', seconds: 5, mark: 'end-card:weave-1' };

/** Runs in the page: defines window.draw(t). Everything depends on `t` only, so every run gives the same frames. */
export function weave({ seconds }) {
  const canvas = document.querySelector('canvas');
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, u = Math.min(W, H * 0.72) / 100, cx = W / 2, cy = H / 2, far = Math.hypot(W, H) / 2;
  const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * v * (v * (6 * v - 15) + 10); };
  const span = (t, from, to) => ease((t - from) / (to - from));

  // The lattice: a tile with one star, drawn once.
  const S = 22 * u;
  const lattice = document.createElement('canvas'); lattice.width = W; lattice.height = H;
  { const l = lattice.getContext('2d'); l.strokeStyle = '#d9a866'; l.lineWidth = Math.max(1, 0.2 * u);
    const star = (x, y, r) => { l.beginPath(); for (let i = 0; i < 16; i += 1) { const a = (Math.PI / 8) * i, q = i % 2 ? r * 0.765 : r; l[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } l.closePath(); l.stroke(); };
    for (let x = cx % S - S; x < W + S; x += S) for (let y = cy % S - S; y < H + S; y += S) {
      star(x, y, S * 0.36); star(x + S / 2, y + S / 2, S * 0.18);
      l.beginPath(); for (const [dx, dy] of [[1, 0], [0, 1]]) { l.moveTo(x + dx * S * 0.36, y + dy * S * 0.36); l.lineTo(x + dx * S * 0.64, y + dy * S * 0.64); } l.stroke();
    } }
  const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const lc = layer.getContext('2d');

  // The arch, as points from its foot on the left over the top to the right.
  const aw = 41 * u, top = cy - 47 * u, foot = cy + 33 * u, spring = cy - 12 * u;
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => { const k = (i + 1) / n, m = 1 - k; return [0, 1].map((d) => m ** 3 * p0[d] + 3 * m * m * k * p1[d] + 3 * m * k * k * p2[d] + k ** 3 * p3[d]); });
  const half = [[-aw, foot], [-aw, spring], ...curve([-aw, spring], [-aw, spring - 20 * u], [-aw * 0.3, top + 9 * u], [0, top], 40)];
  const arch = (part, inset) => { // both halves rise together and meet at the top
    const k = 1 - inset / aw; const pts = half.map(([x, y]) => [x * k, y === foot ? foot : foot + (y - foot) * (1 - inset / (foot - top))]);
    const lengths = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = part * lengths.reduce((a, b) => a + b, 0);
    const shown = [pts[0]];
    for (let i = 0; i < lengths.length && left > 0; i += 1) { const f = Math.min(1, left / lengths[i]); shown.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]); left -= lengths[i]; }
    for (const side of [1, -1]) { c.beginPath(); shown.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](cx + side * x, y)); c.stroke(); }
  };

  // The word: letters in type, the # as four threads in the same space.
  const size = 19 * u; const font = `600 ${size}px U`; const base = cy + 9 * u;
  c.font = font;
  const hashW = size * 0.76; const gap = size * 0.09;
  const parts = [['oba', c.measureText('oba').width], ['#', hashW + 2 * gap], ['da', c.measureText('da').width]];
  const total = parts.reduce((s, p) => s + p[1], 0); let x0 = cx - total / 2;
  const at = Object.fromEntries(parts.map(([s, w]) => { const x = x0; x0 += w; return [s, x]; }));
  const letters = [...[...'oba'].map((ch, i) => ({ ch, x: at.oba + c.measureText('oba'.slice(0, i)).width })), ...[...'da'].map((ch, i) => ({ ch, x: at.da + c.measureText('da'.slice(0, i)).width }))];
  const hx = at['#'] + gap, hTop = base - size * 0.68, hH = size * 0.68;
  const v = [0.31, 0.69].map((k) => hx + hashW * k), r = [0.3, 0.7].map((k) => hTop + hH * k), lean = size * 0.045;
  const thread = (ax, ay, bx, by, k) => { c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); c.stroke(); };
  const up = (i, from = 0, to = 1) => { const p = (k) => [v[i] - lean + 2 * lean * k, base - hH * k]; return [...p(from), ...p(to)]; };

  window.draw = (t) => {
    const leave = 1 - span(t, seconds - 0.8, seconds - 0.1);
    c.globalAlpha = 1; c.shadowBlur = 0; c.fillStyle = '#14060b'; c.fillRect(0, 0, W, H);
    c.globalAlpha = span(t, 0, 0.9) * leave;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, far); g.addColorStop(0, '#651630'); g.addColorStop(0.55, '#360d1b'); g.addColorStop(1, '#14060b'); c.fillStyle = g; c.fillRect(0, 0, W, H);

    // The lattice opens slowly from the middle and stays faint.
    const open = far * 1.35 * span(t, 0.1, 2.6);
    if (open > 1) {
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H); lc.drawImage(lattice, 0, 0);
      const m = lc.createRadialGradient(cx, cy, 0, cx, cy, open); m.addColorStop(0, 'rgba(0,0,0,.35)'); m.addColorStop(0.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
      lc.globalCompositeOperation = 'destination-in'; lc.fillStyle = m; lc.fillRect(0, 0, W, H);
      c.globalAlpha = 0.2 * leave; c.drawImage(layer, 0, 0);
    }
    c.globalAlpha = leave; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#e3b878'; c.lineWidth = 0.55 * u; const drawn = span(t, 0.4, 2); if (drawn) arch(drawn, 0);
    c.strokeStyle = 'rgba(227,184,120,.45)'; c.lineWidth = 0.28 * u; const inner = span(t, 0.75, 2.3); if (inner) arch(inner, 3.4 * u);

    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#e3b878';
    const intro = span(t, 1.3, 2.1); c.globalAlpha = intro * leave; c.font = `500 ${6.6 * u}px U`; c.fillText('dev by', cx, cy - 14 * u + 1.5 * u * (1 - intro));
    c.textAlign = 'left'; c.font = font; c.fillStyle = '#fbf1e4';
    letters.forEach((l, i) => { const k = span(t, 1.6 + i * 0.12, 2.5 + i * 0.12); c.globalAlpha = k * leave; c.fillText(l.ch, l.x, base + 1.8 * u * (1 - k)); });

    // The #: two threads rise, two cross them, over one and under the other.
    c.globalAlpha = leave; c.lineCap = 'butt'; const w = size * 0.098; const ground = '#5a142b';
    const rise = span(t, 2.1, 2.75), cross = span(t, 2.5, 3.3);
    const line = (a, k, color, width) => { c.strokeStyle = color; c.lineWidth = width; thread(...a, k); };
    if (rise > 0) for (const i of [0, 1]) line(up(i), rise, '#e8a24f', w);
    if (cross > 0) {
      r.forEach((y, j) => { const a = j ? [hx + hashW, y, hx, y] : [hx, y, hx + hashW, y]; line(a, cross, '#f6cf8e', w); });
      // Where the upright passes over, a short piece of it is drawn again with a gap on both sides.
      for (const [i, j] of [[0, 1], [1, 0]]) {
        const k = (base - r[j]) / hH, d = (w * 1.15) / hH; const reached = j ? 1 - (v[i] - hx) / hashW : (v[i] - hx) / hashW; const show = span(cross, reached - 0.02, reached + 0.12);
        if (!show) continue; c.globalAlpha = show * leave; line(up(i, k - d * 0.5, k + d * 0.5), 1, ground, w * 1.5); line(up(i, k - d, k + d), 1, '#e8a24f', w); c.globalAlpha = leave;
      }
      for (const [i, j] of [[0, 0], [1, 1]]) {
        const reached = j ? 1 - (v[i] - hx) / hashW : (v[i] - hx) / hashW; const show = span(cross, reached - 0.02, reached + 0.12); if (!show) continue;
        c.globalAlpha = show * leave; const x = v[i]; line([x - w * 0.5, r[j], x + w * 0.5, r[j]], 1, ground, w * 1.5); line([x - w * 1.1, r[j], x + w * 1.1, r[j]], 1, '#f6cf8e', w); c.globalAlpha = leave;
      }
    }
    // A thin line closes the composition.
    const under = 25 * u * span(t, 3, 3.8);
    if (under > 0) { const q = c.createLinearGradient(cx - under, 0, cx + under, 0); q.addColorStop(0, 'rgba(227,184,120,0)'); q.addColorStop(0.5, 'rgba(227,184,120,.9)'); q.addColorStop(1, 'rgba(227,184,120,0)'); c.fillStyle = q; c.fillRect(cx - under, cy + 19 * u, 2 * under, Math.max(1, 0.35 * u)); }
  };
}
