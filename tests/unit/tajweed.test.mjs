// Tajweed layer: the Quran text is never changed (all 6,236 ayahs), every annotation fits the verified text, the
// data was built from the current verified dataset, and every colour is readable on every reading surface.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { AYAHS } from '../e2e/helpers.mjs';
import { ratio } from './contrast.test.mjs';

const { RULES, tajweedRuns } = await import('../../assets/js/features/tajweed.js');
const { stripBasmala } = await import('../../assets/js/core/arabic.js');
const DATA = new URL('../../assets/data/tajweed/', import.meta.url);
const load = (n) => JSON.parse(readFileSync(new URL(`${n}.json`, DATA), 'utf8'));

test('built from the current verified dataset (hash recorded in report.json)', () => {
  const report = JSON.parse(readFileSync(new URL('report.json', DATA), 'utf8'));
  const raw = gunzipSync(readFileSync(new URL('../../backend/app/data/ayahs.json.gz', import.meta.url)));
  assert.equal(report.verified_text_sha256, createHash('sha256').update(raw).digest('hex'));
  assert.ok(report.spans_kept / report.spans_in_source > 0.94, 'most rule spans transferred');
});

test('every annotation is inside its ayah and names a known rule', () => {
  const byKey = new Map(AYAHS.map((a) => [`${a.surah}:${a.numberInSurah}`, a.text]));
  let count = 0;
  for (let n = 1; n <= 114; n += 1) {
    for (const [ayah, spans] of Object.entries(load(n))) {
      const text = byKey.get(`${n}:${ayah}`);
      assert.ok(text, `${n}:${ayah} exists`);
      const len = Array.from(text).length;
      for (const [start, end, rule] of spans) {
        assert.ok(RULES.includes(rule), rule);
        assert.ok(start >= 0 && end > start && end <= len, `${n}:${ayah} ${start}-${end}/${len}`);
        count += 1;
      }
    }
  }
  assert.ok(count > 50000, `${count} annotations`);
});

test('rule letters: hamzat al-wasl spans hold ٱ, qalqalah spans hold ق ط ب ج د, lam shamsiyyah spans hold ل', () => {
  const need = { hamzat_wasl: 'ٱ', qalqalah: 'قطبجد', lam_shamsiyyah: 'ل' };
  const byKey = new Map(AYAHS.map((a) => [`${a.surah}:${a.numberInSurah}`, Array.from(a.text)]));
  for (let n = 1; n <= 114; n += 1) {
    for (const [ayah, spans] of Object.entries(load(n))) {
      const chars = byKey.get(`${n}:${ayah}`);
      for (const [start, end, rule] of spans) {
        if (need[rule]) assert.ok(chars.slice(start, end).some((c) => need[rule].includes(c)), `${n}:${ayah} ${rule} "${chars.slice(start, end).join('')}"`);
      }
    }
  }
});

test('the coloured runs rejoin to exactly the displayed verified text, for all 6,236 ayahs', () => {
  const cache = {};
  let coloured = 0;
  for (const a of AYAHS) {
    cache[a.surah] ??= load(a.surah);
    const shown = stripBasmala(a.text, a.surah, a.numberInSurah);
    const runs = tajweedRuns(a.text, shown, cache[a.surah][String(a.numberInSurah)]);
    assert.ok(runs, `${a.surah}:${a.numberInSurah}`);
    assert.equal(runs.map((r) => r.text).join(''), shown, `${a.surah}:${a.numberInSurah}`);
    for (const r of runs) {
      if (!r.rule) continue;
      coloured += 1;
      assert.ok(!/^\p{M}/u.test(r.text) || r.text === ' ', `${a.surah}:${a.numberInSurah}: a coloured run starts with its letter, not a mark`);
    }
  }
  assert.ok(coloured > 40000, `${coloured} coloured runs`);
});

test('a span over the removed Basmala of ayah 1 is ignored; non-matching text is refused', () => {
  const full = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ';
  const shown = 'الٓمٓ';
  const runs = tajweedRuns(full, shown, [[7, 8, 'hamzat_wasl'], [Array.from(full).length - 5, Array.from(full).length, 'madd_6']]);
  assert.equal(runs.map((r) => r.text).join(''), shown);
  assert.ok(runs.every((r) => r.rule !== 'hamzat_wasl'));
  assert.equal(tajweedRuns('abc', 'xyz', []), null);
});

test('every tajweed colour has ≥ 3:1 contrast (large text) on every reading surface, light and dark', () => {
  const css = readFileSync(new URL('../../assets/css/main.css', import.meta.url), 'utf8');
  const block = (sel) => { const i = css.indexOf(sel); return css.slice(i, css.indexOf('}', i)); };
  const vars = (b) => Object.fromEntries([...b.matchAll(/--tj-([\w]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
  const light = vars(block(':root {\n  --tj-ghunnah'));
  const dark = vars(block(':root.dark-mode, .reading-box.reading-theme--night {'));
  assert.deepEqual(Object.keys(light).sort(), [...RULES].sort());
  assert.deepEqual(Object.keys(dark).sort(), [...RULES].sort());
  for (const [rule, colour] of Object.entries(light)) for (const bg of ['#fffdf7', '#fbf6e8', '#f1e3c6']) assert.ok(ratio(colour, bg) >= 3, `${rule} ${colour} on ${bg}: ${ratio(colour, bg).toFixed(2)}`);
  for (const [rule, colour] of Object.entries(dark)) for (const bg of ['#111a2e', '#0b1120']) assert.ok(ratio(colour, bg) >= 3, `${rule} ${colour} on ${bg}`);
});

test('every rule has a name and an explanation in the four languages', async () => {
  const { translations } = await import('../../assets/js/data/translations.js');
  for (const lang of ['ar', 'en', 'es', 'fr']) for (const r of RULES) assert.ok(translations[lang][`tj_${r}`] && translations[lang][`tj_${r}_d`], `${lang} ${r}`);
});
