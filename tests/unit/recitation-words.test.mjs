// Word matching of the memorisation lab, measured on the whole Quran: standard spelling is accepted for every word,
// and a different word is never counted as correct.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stripBasmala } from '../../assets/js/core/arabic.js';
import { alignRecitation, compareWords, isPerfect, recitationScore, tokenize } from '../../assets/js/core/recitation.js';
import { loadAyahs } from './data.mjs';

const ayahs = loadAyahs();
const ayah = (s, n) => ayahs.find((a) => a.surah === s && a.numberInSurah === n);

const plain = (a) => stripBasmala(a.simple, a.surah, a.numberInSurah);
const text = (a) => stripBasmala(a.text, a.surah, a.numberInSurah);

test('every word of the Quran is accepted in standard spelling', () => {
  const refused = new Set();
  let words = 0;
  for (const a of ayahs) {
    const [u, s] = [tokenize(text(a)), tokenize(plain(a))];
    if (u.length !== s.length) continue; // «يَٰٓأَيُّهَا» is two words there: the next test
    u.forEach((w, i) => { words += 1; if (!['exact', 'spelling'].includes(compareWords(w, s[i]))) refused.add(`${w} | ${s[i]}`); });
  }
  assert.ok(words > 70000);
  assert.deepEqual([...refused], []);
});

test('every ayah recited correctly in standard spelling is perfect, with a score of 100', () => {
  const bad = ayahs.filter((a) => { const r = alignRecitation(text(a), plain(a)); return !isPerfect(r) || recitationScore(r) !== 100; });
  assert.deepEqual(bad.map((a) => `${a.surah}:${a.numberInSurah}`), []);
});

test('another word is never correct, however similar', () => {
  for (const [expected, heard] of [
    ['قُلْ', 'قال'], ['قَالَ', 'قل'], ['تَعْمَلُونَ', 'يعملون'], ['يَعْلَمُونَ', 'تعلمون'], ['لَهُمْ', 'لكم'], ['رَّحِيمٌ', 'رحمن'],
    ['أَنزَلْنَا', 'نزلنا'], ['وَمَن', 'من'], ['غَفُورٌ', 'غفار'], ['كَفَرُوا۟', 'كفر'], ['عَلِيمٌ', 'عالم'], ['يُخَٰدِعُونَ', 'يخدعون'],
    ['قَٰتَلَ', 'قتل'], ['مَسَٰجِدَ', 'مسجد'], ['وَٰحِدٌ', 'احد'], ['مَا', 'ماء'], ['إِلَىٰ', 'الا'],
  ]) assert.ok(!['exact', 'spelling'].includes(compareWords(expected, heard)), `${expected} / ${heard}`);
});

test('a one-letter difference is marked for checking: accepted in practice, not in a self-test', () => {
  const r = alignRecitation('وَمَا ٱللَّهُ بِغَٰفِلٍ عَمَّا تَعْمَلُونَ', 'وما الله بغافل عما يعملون');
  assert.deepEqual(r.words.map((w) => w.status), ['correct', 'correct', 'correct', 'correct', 'doubtful']);
  assert.deepEqual(r.doubtful.map((d) => d.heard), ['يعملون']);
  assert.ok(r.complete && !isPerfect(r));
  assert.equal(recitationScore(r), 90);
  const say = alignRecitation(text(ayah(109, 1)), 'قال يا أيها الكافرون');
  assert.equal(say.words[0].status, 'substituted');
  assert.ok(!isPerfect(say));
});
