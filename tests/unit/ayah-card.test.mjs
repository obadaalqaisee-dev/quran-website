// Ayah cards: line wrapping never alters the Quran text (whole words only; the lines rejoin to the exact text).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AYAHS } from '../e2e/helpers.mjs';

const { wrapWords, THEMES, SIZES } = await import('../../assets/js/features/ayah-card.js');

test('wrapping keeps every character of every ayah, in order, for any width', () => {
  const measure = (s) => s.length * 10;
  for (const ayah of AYAHS.filter((_, i) => i % 7 === 0)) {
    for (const width of [120, 400, 900]) {
      const lines = wrapWords(ayah.text, width, measure);
      assert.equal(lines.join(' '), ayah.text, `${ayah.surah}:${ayah.numberInSurah} @${width}`);
      assert.ok(lines.every((l) => l.length > 0));
    }
  }
});

test('themes and sizes are defined', () => {
  assert.deepEqual(Object.keys(THEMES), ['emerald', 'ivory', 'night', 'sand']);
  assert.deepEqual(SIZES.square, [1080, 1080]);
});
