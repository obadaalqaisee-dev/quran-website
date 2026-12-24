// Prayer and wudu illustrations, the icon system, and the content policy of the calculation methods.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { CONVENTIONS } from '../../assets/js/core/prayer-calc.js';
import { COUNTRY_METHOD, METHODS, calculationFor } from '../../assets/js/core/prayer-regions.js';
import { iconFor, plainLabel } from '../../assets/js/core/icons.js';
import { LESSONS, POSTURES, WUDU_STEPS } from '../../assets/js/data/prayer-lessons.js';
import { translations } from '../../assets/js/data/translations.js';
import { PRAYER_ART, WUDU_ART } from '../../scripts/illustrations.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const LANGS = ['ar', 'en', 'es', 'fr'];
const STEPS = [...POSTURES, ...WUDU_STEPS];

test('ten prayer positions and twelve wudu steps, in order', () => {
  assert.deepEqual(POSTURES.map((p) => p.id), ['qiyam', 'takbir', 'qabd', 'ruku', 'itidal', 'sujud', 'jalsa', 'tashahhud', 'tawarruk', 'tasleem']);
  // Quran 5:6: face, arms, head, feet — with the sunnah acts around them.
  assert.deepEqual(WUDU_STEPS.map((s) => s.id), ['niyyah', 'hands', 'mouth', 'nose', 'face', 'arm-right', 'arm-left', 'head', 'ears', 'foot-right', 'foot-left', 'dhikr']);
  assert.deepEqual(WUDU_STEPS.map((s) => s.times), [0, 3, 3, 3, 3, 3, 3, 1, 1, 3, 3, 0]);
  assert.equal(LESSONS.find((l) => l.id === 'wudu').blocks.filter((b) => b.type === 'wudu').length, 1);
});

test('every step is written in the four languages and its legend matches the markers of its drawing', () => {
  for (const step of STEPS) {
    const svg = read(step.img);
    const markers = svg.match(/<g class="mark"/g).length;
    assert.equal(step.points.length, markers, `${step.id}: ${markers} markers`);
    for (const text of [step.title, step, ...step.points, ...(step.note ? [step.note] : [])]) {
      for (const lang of LANGS) assert.ok(text[lang]?.trim(), `${step.id}: ${lang}`);
    }
  }
});

test('illustrations are small, self-contained, accessible and have a dark drawing', () => {
  for (const { id, img } of STEPS) {
    const svg = read(img);
    assert.ok(statSync(join(ROOT, img)).size < 40_000, `${id}: under 40 kB`);
    assert.match(svg, /^<svg id="dark"[^>]*viewBox="0 0 320 240" role="img" aria-label="[^"]+"/);
    assert.match(svg, /svg:target\{--bg/);
    assert.doesNotMatch(svg, /NaN|undefined|<text|<image|<script|href="[^#]/);
  }
});

test('the committed drawings are the ones scripts/illustrations.mjs produces, and all are precached', () => {
  const sw = read('sw.js');
  for (const [dir, art] of [['prayer', PRAYER_ART], ['wudu', WUDU_ART]]) {
    assert.deepEqual(readdirSync(join(ROOT, 'assets/img', dir)).sort(), Object.keys(art).map((k) => `${k}.svg`).sort());
    for (const [id, svg] of Object.entries(art)) {
      assert.equal(read(`assets/img/${dir}/${id}.svg`), svg, `${dir}/${id}`);
      assert.ok(sw.includes(`'assets/img/${dir}/${id}.svg'`), `${dir}/${id} precached`);
    }
  }
});

test('in sujud the forehead marker lies on the mat, like the palms, knees and toes', () => {
  const dots = [...PRAYER_ART.sujud.matchAll(/class="touch" cx="[\d.]+" cy="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.equal(dots.length, 4); // one side of the body: forehead with nose, palm, knee, toes
  for (const y of dots) assert.ok(Math.abs(y - 209) <= 2);
});

test('every pictograph used in the interface strings has an icon, and every icon exists', () => {
  const sprite = read('assets/img/icons.svg');
  const chars = new Set();
  const collect = (v) => { for (const m of String(v).matchAll(/\p{Extended_Pictographic}|[☰☆✓✔✖]/gu)) chars.add(m[0]); };
  for (const lang of LANGS) Object.values(translations[lang]).forEach(collect);
  collect(read('index.html'));
  LESSONS.forEach((l) => collect(l.icon));
  for (const typographic of ['©', '▶', '↗']) chars.delete(typographic); // drawn by the text font, not as emoji
  const missing = [...chars].filter((c) => !iconFor(c));
  assert.deepEqual(missing, []);
  for (const c of chars) assert.ok(sprite.includes(`id="${iconFor(c)}"`), `${c} → ${iconFor(c)}`);
  assert.equal(plainLabel('🔍 ابحث'), 'ابحث');
  assert.equal(plainLabel('⭐'), '⭐', 'a label is never emptied');
});

test('the ornamental divider is an eight-point star, never a cross-shaped conic gradient', () => {
  assert.doesNotMatch(read('assets/css/main.css'), /conic-gradient\(from 22\.5deg/);
});

test('content policy: only Sunni authorities are offered as calculation methods', () => {
  for (const id of [0, 7]) {
    assert.ok(!METHODS.includes(id));
    assert.ok(!Object.values(COUNTRY_METHOD).includes(id));
    assert.equal(CONVENTIONS[id], undefined);
    for (const lang of LANGS) assert.equal(translations[lang][`pm_${id}`], undefined);
  }
  assert.equal(calculationFor('IR', {}).method, 3);
  assert.doesNotMatch(read('assets/js/data/translations-prayer.js'), /shia|شيع|chi[ií]t|qum|qom|قم\)/i);
  assert.ok(existsSync(join(ROOT, 'docs/content_policy.md')));
});
