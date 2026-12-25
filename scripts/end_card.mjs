// Adds the closing screen to the site's videos: black, with the developer's name.
//
//   node scripts/end_card.mjs <video.mp4>...
//
// The video is encoded again once; a file that already has the screen (marked in its metadata) is left alone.
// scripts/render_*_reels.mjs make videos without it: run this on what they write, then update `seconds` in
// assets/js/data/reels.js. Needs ffmpeg and Playwright.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { BASE_CSS, openPage } from './reel_studio.mjs';

export const NAME = 'dev_OBA_AL_qaisee';
export const SECONDS = 2.6;
const MARK = 'end-card:1';
const star = Array.from({ length: 16 }, (_, i) => { const a = (Math.PI / 8) * i - Math.PI / 2; const r = i % 2 ? 7.6 : 10; return `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');

const probe = (file, entries) => execFileSync('ffprobe', ['-v', 'error', '-show_entries', entries, '-of', 'default=nw=1:nk=1', file], { encoding: 'utf8' }).trim();
const dir = mkdtempSync(join(tmpdir(), 'card-'));
const { browser, page } = await openPage();
for (const file of process.argv.slice(2)) {
  if (probe(file, 'format_tags=comment').includes(MARK)) { console.log(file, 'already has it'); continue; }
  const [w, h, rate] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split(',');
  const bits = Math.round(Number(probe(file, 'format=bit_rate')) * 1.05); // never heavier than the original
  const sound = probe(file, 'stream=codec_type').includes('audio');
  const u = Math.min(Number(w), Number(h) * 0.9) / 100;
  await page.setViewportSize({ width: Number(w), height: Number(h) });
  await page.setContent(`<!doctype html><style>${BASE_CSS}body{width:100vw;height:100vh;display:grid;place-content:center;justify-items:center;gap:${3.4 * u}px;background:#000}
    svg{width:${9 * u}px;fill:none;stroke:#d9b566;stroke-width:1}p{font:600 ${6.6 * u}px U;letter-spacing:.02em;color:#f7f1e2}i{width:${46 * u}px;height:${Math.max(1, 0.35 * u)}px;background:linear-gradient(90deg,#0000,#d9b566,#0000)}</style>
    <svg viewBox="0 0 24 24"><polygon points="${star}"/><circle cx="12" cy="12" r="3.4"/></svg><i></i><p dir="ltr">${NAME}</p><i></i>`);
  await page.evaluate(() => document.fonts.load('600 40px U', 'dev'));
  const png = join(dir, 'card.png');
  await page.screenshot({ path: png });
  const temp = join(dir, 'out.mp4');
  const long = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-loop', '1', '-framerate', rate, '-t', String(SECONDS), '-i', png,
    '-f', 'lavfi', '-t', String(long + SECONDS), '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', `[0:v]setsar=1,fps=${rate},format=yuv420p,fade=out:st=${(long - 0.35).toFixed(2)}:d=0.35[a];[1:v]setsar=1,format=yuv420p,fade=in:d=0.5,fade=out:st=${SECONDS - 0.35}:d=0.35[b];[a][b]concat=n=2:v=1[v];${sound ? '[0:a]aresample=44100,aformat=channel_layouts=stereo[s];[s][2:a]amix=inputs=2:duration=longest:normalize=0[o]' : '[2:a]anull[o]'}`,
    '-map', '[v]', '-map', '[o]', '-t', String(long + SECONDS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-maxrate', String(bits), '-bufsize', String(bits * 2), '-c:a', 'aac', '-b:a', '128k', '-metadata', `comment=${MARK}`, '-movflags', '+faststart+use_metadata_tags', temp]);
  copyFileSync(temp, file);
  console.log(file, probe(file, 'format=duration'));
}
await browser.close();
rmSync(dir, { recursive: true });
