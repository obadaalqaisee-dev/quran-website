// Renders the site's designed Quran reels: ayah text over a drawn landscape, with a recitation.
//
//   node scripts/render_quran_reels.mjs --audio <dir> [--only <name>] [--stills <dir>]
//
// <dir>/<read>/ holds the surah files of mp3quran.net (013.mp3) and their ayah timings (013.json, from
// https://www.mp3quran.net/api/v3/ayat_timing?surah=13&read=4). mp3quran.net allows any visitor or developer to use
// its material (https://www.mp3quran.net/ar/privacy, «الحقوق»). --stills writes one PNG per phrase instead.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { BASE_CSS, H, W, arabic, arg, ayahText, encode, openStage, takeStills } from './reel_studio.mjs';

const LEAD = 0.9, TAIL = 1.8;
const SHATRI = { read: 4, name: 'أبو بكر الشاطري' }, AFASY = { read: 123, name: 'مشاري العفاسي' };

// `breaks`: seconds from the start of an ayah at which its 2nd, 3rd... phrase begins (phrases end at the waqf marks).
// They belong to this reciter's recording: measure them again when the reciter changes.
const CLIPS = [
  { name: 'ease', scene: 'dawn', reciter: AFASY, surah: 94, from: 5, to: 8, title: 'سورة الشرح', breaks: {} },
  { name: 'hearts-rest', scene: 'sea', reciter: SHATRI, surah: 13, from: 28, to: 28, title: 'سورة الرعد', breaks: { 28: [8.2] } },
  { name: 'near', scene: 'stars', reciter: AFASY, surah: 2, from: 186, to: 186, title: 'سورة البقرة', breaks: { 186: [8.6, 15] } },
  { name: 'mercy', scene: 'dunes', reciter: SHATRI, surah: 39, from: 53, to: 53, title: 'سورة الزمر', breaks: { 53: [10.9, 16.3] } },
];

const audio = arg('audio'), only = arg('only'), stills = arg('stills');
if (!audio) throw new Error('--audio <dir> is required');
const phrasesOf = (text) => text.split(/(?<=[ۖۗۘۚۛۜ])\s+/);
const fileOf = (clip, type) => join(audio, String(clip.reciter.read), `${String(clip.surah).padStart(3, '0')}.${type}`);

function timeline(clip) {
  const timing = JSON.parse(readFileSync(fileOf(clip, 'json')));
  const at = (a) => timing.find((t) => t.ayah === a);
  const begin = at(clip.from).start_time / 1000, end = at(clip.to).end_time / 1000;
  const phrases = [];
  for (let a = clip.from; a <= clip.to; a++) {
    const parts = phrasesOf(ayahText(clip.surah, a)), starts = [0, ...(clip.breaks[a] || [])];
    if (parts.length !== starts.length) throw new Error(`${clip.name}: ${parts.length} phrases, ${starts.length} times`);
    parts.forEach((text, i) => phrases.push({ text, mark: i === parts.length - 1 ? arabic(a) : '', at: LEAD + at(a).start_time / 1000 - begin + starts[i] }));
  }
  const total = LEAD + end - begin + TAIL;
  phrases.forEach((p, i) => { p.until = phrases[i + 1]?.at ?? total; });
  const ref = clip.from === clip.to ? arabic(clip.from) : `${arabic(clip.from)}–${arabic(clip.to)}`;
  return { scene: clip.scene, title: `${clip.title} · ${ref}`, reciter: `تلاوة: ${clip.reciter.name}`, phrases, total, begin, end };
}

const HTML = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>${BASE_CSS}
.shade{background:radial-gradient(ellipse 85% 36% at 50% 42%,rgba(4,10,26,.5),rgba(4,10,26,0))}
.head{position:absolute;top:150px;width:100%;text-align:center;font:600 27px U;color:#f4dfae;text-shadow:0 2px 10px #0009}
.head small{display:block;margin-top:8px;font:500 21px U;color:#fffd}
.head i{display:block;width:150px;height:2px;margin:16px auto 0;background:linear-gradient(90deg,#0000,#f4dfae,#0000)}
.ayah{position:absolute;top:290px;height:510px;left:70px;right:70px;display:flex;align-items:center;justify-content:center;text-align:center;font:400 60px/1.95 Q;text-shadow:0 2px 6px #000a,0 0 34px #000a;text-wrap:balance}
.ayah b{font:400 40px Q;color:#f4dfae;white-space:nowrap}
</style><canvas id="c" width="${W}" height="${H}"></canvas><div class="shade"></div>
<div class="head"><span id="t"></span><small id="r"></small><i></i></div><div class="ayah"><p id="a"></p></div></html>`;

function play() {
  const { ease } = window, a = document.getElementById('a');
  let clip, shown;
  window.load = (next) => { clip = next; shown = null; document.getElementById('t').textContent = clip.title; document.getElementById('r').textContent = clip.reciter; };
  window.draw = (t) => {
    window.scene(clip.scene, t, ease(t / clip.total));
    const p = clip.phrases.findLast((x) => t >= x.at - 0.25) || clip.phrases[0];
    if (p !== shown) { shown = p; a.textContent = p.text; if (p.mark) { const b = document.createElement('b'); b.textContent = `\u00a0﴿${p.mark}﴾`; a.append(b); } }
    const last = p === clip.phrases.at(-1);
    a.style.opacity = Math.min(ease((t - p.at + 0.25) / 0.45), last ? 1 : ease((p.until - 0.25 - t) / 0.3));
    document.body.style.opacity = Math.min(ease(t / 0.5), ease((clip.total - t) / 0.7));
  };
}

const { browser, page } = await openStage(HTML, play);
for (const clip of CLIPS.filter((x) => !only || x.name === only)) {
  const line = timeline(clip), long = line.end - line.begin, first = line.phrases[0];
  await page.evaluate((x) => window.load(x), line);
  if (stills) await takeStills(page, clip.name, line.phrases.map((p) => (p.at + p.until) / 2), stills);
  else await encode(page, { name: clip.name, total: line.total, poster: Math.min(first.at + 1.5, first.until - 0.8),
    input: ['-ss', String(line.begin), '-t', String(long), '-i', fileOf(clip, 'mp3')],
    filter: `afade=in:d=0.04,afade=out:st=${long - 0.15}:d=0.15,loudnorm=I=-16:TP=-1.5,aresample=44100,adelay=${LEAD * 1000}:all=1` });
}
await browser.close();
