// Adds the closing screen to the site's videos: black, a point of light draws an eight-pointed star, the star
// opens, and the developer's name is written letter by letter.
//
//   node scripts/end_card.mjs [--design weave] [--crf 28] <video.mp4>...     (a higher crf makes a smaller file)
//
// `--design weave` adds the other screen, «dev by oba#da» (scripts/end_card_weave.mjs), used by the clips of 2026-12-30.
// The video is encoded again once; a file that already has this screen (marked in its metadata) is left alone, and
// the earlier still screen (`end-card:1`) is cut off and replaced.
// scripts/render_*_reels.mjs make videos without it: run this on what they write, then update `seconds` in
// assets/js/data/reels.js. Needs ffmpeg and Playwright.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { WEAVE, weave } from './end_card_weave.mjs';
import { BASE_CSS, openPage } from './reel_studio.mjs';

const args = process.argv.slice(2);
const design = args[0] === '--design' ? args.splice(0, 2)[1] : 'star';
const crf = args[0] === '--crf' ? args.splice(0, 2)[1] : null;
if (!['star', 'weave'].includes(design)) throw new Error(`unknown design: ${design}`);
const { name: NAME, seconds: SECONDS, mark: MARK } = design === 'weave' ? WEAVE : { name: 'dev_OBA_AL_qaisee', seconds: 4.2, mark: 'end-card:2' };
const STILL = { mark: 'end-card:1', seconds: 2.6 };

const probe = (file, entries, stream) => execFileSync('ffprobe', ['-v', 'error', ...(stream ? ['-select_streams', stream] : []), '-show_entries', entries, '-of', 'default=nw=1:nk=1', file], { encoding: 'utf8' }).trim();
const dir = mkdtempSync(join(tmpdir(), 'card-'));
const { browser, page } = await openPage();

/** Runs in the page: draws the card at `t` seconds. Everything depends on `t` only, so every run gives the same frames. */
function setUp({ name, seconds }) {
  const canvas = document.querySelector('canvas');
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, u = Math.min(W, H * 0.9) / 100, cx = W / 2, cy = H / 2;
  const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  const span = (t, from, to) => ease((t - from) / (to - from));
  const glow = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,226,160,${a})`); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // The outline of the eight-pointed star (two squares), as 16 corners.
  const star = Array.from({ length: 17 }, (_, i) => { const a = (Math.PI / 8) * i - Math.PI / 2, r = i % 2 ? 0.765 : 1; return [r * Math.cos(a), r * Math.sin(a)]; });
  const trace = (x, y, r, turn, part) => { // the first `part` of the outline; returns its end
    const at = part * 16; let end;
    c.beginPath();
    for (let i = 0; i <= Math.ceil(at); i += 1) {
      const k = i <= at ? 0 : i - at, p = star[i], q = star[Math.max(0, i - 1)];
      const px = p[0] + (q[0] - p[0]) * k, py = p[1] + (q[1] - p[1]) * k;
      end = [x + r * (px * Math.cos(turn) - py * Math.sin(turn)), y + r * (px * Math.sin(turn) + py * Math.cos(turn))];
      c[i ? 'lineTo' : 'moveTo'](...end);
    }
    c.stroke();
    return end;
  };
  c.font = `600 ${7 * u}px U`; c.textBaseline = 'middle';
  const letters = [...name].map((ch, i) => ({ ch, x: c.measureText(name.slice(0, i)).width }));
  const width = c.measureText(name).width;
  const dust = Array.from({ length: 46 }, (_, i) => { const r = (n) => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); }; return { a: r(12.9) * 6.283, d: 16 + 44 * r(78.2), s: 0.18 + 0.4 * r(37.7), w: r(93.9) * 6.283 }; });

  window.draw = (t) => {
    c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.globalAlpha = 1 - span(t, seconds - 0.5, seconds - 0.05);
    const drawn = span(t, 0.15, 1.15), open = span(t, 1.2, 1.9), write = (t - 1.55) / 1.1;
    const sy = cy - 11 * u * open, r = (13 - 5 * open) * u, turn = (Math.PI / 4) * open;
    c.lineJoin = c.lineCap = 'round';
    // Rings of the same star leave the centre as it opens.
    for (const lag of [0, 0.16, 0.32]) {
      const k = (t - 1.2 - lag) / 1.5;
      if (k <= 0 || k >= 1) continue;
      c.strokeStyle = `rgba(217,181,102,${0.6 * (1 - k) ** 2})`; c.lineWidth = 0.22 * u;
      trace(cx, sy, r + 62 * u * (1 - (1 - k) ** 3), turn + k * 0.5, 1);
    }
    for (const p of dust) {
      const k = 1 - (1 - Math.max(0, Math.min(1, (t - 1.2) / 2.6))) ** 3;
      if (!k) continue;
      c.fillStyle = `rgba(255,224,160,${0.65 * (1 - k * 0.8) * (0.6 + 0.4 * Math.sin(t * 5 + p.w))})`;
      c.beginPath(); c.arc(cx + Math.cos(p.a) * p.d * u * k, sy + Math.sin(p.a) * p.d * u * k, p.s * u, 0, 7); c.fill();
    }
    if (drawn) {
      glow(cx, sy, 26 * u, 0.2 * drawn + 0.35 * Math.max(0, 1 - Math.abs(t - 1.3) / 0.3));
      c.strokeStyle = '#d9b566'; c.lineWidth = 0.55 * u;
      const tip = trace(cx, sy, r, turn, drawn);
      if (drawn < 1) { glow(...tip, 6 * u, 1); }
      c.globalAlpha *= open; c.lineWidth = 0.4 * u; trace(cx, sy, r * 0.52, -turn, 1); c.globalAlpha = 1 - span(t, seconds - 0.5, seconds - 0.05);
    } else glow(cx, cy - 13 * u, 6 * u * span(t, 0, 0.15), 1);
    // The name, behind a moving light.
    const ny = cy + 8 * u, left = cx - width / 2, fade = c.globalAlpha;
    c.font = `600 ${7 * u}px U`; c.textAlign = 'left';
    for (const [i, l] of letters.entries()) {
      const k = ease((write * (letters.length + 5) - i) / 5);
      if (!k) continue;
      c.globalAlpha = fade * k; c.shadowColor = '#ffd98a'; c.shadowBlur = 4 * u * (1 - k) + 0.6 * u;
      c.fillStyle = `rgb(${247 + 8 * (1 - k)},${241 - 24 * (1 - k)},${226 - 90 * (1 - k)})`;
      c.fillText(l.ch, left + l.x, ny + 3 * u * (1 - k));
    }
    c.globalAlpha = fade; c.shadowBlur = 0;
    if (write > 0 && write < 1) glow(left + width * write, ny, 9 * u, 0.55 * Math.sin(Math.PI * write));
    const line = span(t, 2.2, 3) * width * 0.6;
    if (line) { const g = c.createLinearGradient(cx - line, 0, cx + line, 0); g.addColorStop(0, '#d9b56600'); g.addColorStop(0.5, '#d9b566'); g.addColorStop(1, '#d9b56600'); c.fillStyle = g; c.fillRect(cx - line, ny + 7 * u, 2 * line, Math.max(1, 0.3 * u)); }
  };
}

/** The frames of the card at a size and frame rate, drawn once. */
async function frames(w, h, rate) {
  const folder = join(dir, `${w}x${h}-${rate.replace('/', '_')}`);
  if (existsSync(folder)) return folder;
  mkdirSync(folder);
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<!doctype html><style>${BASE_CSS}body{margin:0;background:#000}canvas{display:block}</style><canvas width="${w}" height="${h}"></canvas>`);
  await page.evaluate(() => Promise.all(['600 40px U', '900 40px U'].map((f) => document.fonts.load(f, 'dev'))));
  await page.evaluate(design === 'weave' ? weave : setUp, { name: NAME, seconds: SECONDS });
  const [n, d] = rate.split('/').map(Number);
  for (let i = 0; i < Math.round((SECONDS * n) / d); i += 1) {
    await page.evaluate((t) => window.draw(t), (i * d) / n);
    await page.screenshot({ path: join(folder, `${String(i).padStart(4, '0')}.png`) });
  }
  return folder;
}

for (const file of args) {
  const comment = probe(file, 'format_tags=comment');
  if (comment.includes('end-card:') && !comment.includes(STILL.mark)) { console.log(file, 'already has it'); continue; }
  const [w, h, rate] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0:s=x', file], { encoding: 'utf8' }).trim().split('x');
  const card = await frames(Number(w), Number(h), rate);
  const bits = Math.round(Number(probe(file, 'stream=bit_rate', 'v:0')) * 1.05); // never heavier than the original
  const most = design === 'weave' ? Math.max(bits, 1.2e6) : bits; // the lines of this screen need more than the smallest clips have
  const sound = probe(file, 'stream=codec_type').includes('audio');
  const soundBits = sound ? Math.round(Math.min(128e3, Math.max(48e3, Number(probe(file, 'stream=bit_rate', 'a:0'))))) : 48e3;
  const long = Number(probe(file, 'stream=duration', 'v:0')) - (comment.includes(STILL.mark) ? STILL.seconds : 0);
  const temp = join(dir, 'out.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', String(long), '-i', file, '-framerate', rate, '-i', join(card, '%04d.png'),
    '-f', 'lavfi', '-t', String(long + SECONDS), '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', `[0:v]setsar=1,fps=${rate},format=yuv420p,fade=out:st=${(long - 0.35).toFixed(2)}:d=0.35[a];[1:v]setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1[v];${sound ? '[0:a]aresample=44100,aformat=channel_layouts=stereo[s];[s][2:a]amix=inputs=2:duration=longest:normalize=0[o]' : '[2:a]anull[o]'}`,
    '-map', '[v]', '-map', '[o]', '-t', String(long + SECONDS), '-c:v', 'libx264', '-preset', 'medium', '-crf', crf ?? (most > bits && bits < 6e5 ? '25' : '22'), '-maxrate', String(most), '-bufsize', String(most * 2), '-c:a', 'aac', '-b:a', String(soundBits), '-metadata', `comment=${MARK}`, '-movflags', '+faststart+use_metadata_tags', temp]);
  copyFileSync(temp, file);
  console.log(file, probe(file, 'format=duration'));
}
await browser.close();
rmSync(dir, { recursive: true });
