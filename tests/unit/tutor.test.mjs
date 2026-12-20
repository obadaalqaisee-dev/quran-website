// Quran tutor: exercises are generated correctly from the site's tables and the verified text; progress is safe.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AYAHS } from '../e2e/helpers.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.document = { dispatchEvent() {}, documentElement: {}, querySelectorAll: () => [] };
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init?.detail; } };
const T = await import('../../assets/js/features/tutor.js');
const { ARABIC_LETTERS } = await import('../../assets/js/data/journey-paths.js');
const { stripBasmala } = await import('../../assets/js/core/arabic.js');

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test('eight stages in order', () => {
  assert.deepEqual(T.STAGES, ['letters', 'harakat', 'joining', 'words', 'verses', 'listening', 'practice', 'tajweed']);
});

test('letters, harakat and joining quizzes: five questions, three or two options, the answer is among them and correct', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    for (const stage of ['letters', 'harakat', 'joining']) {
      const quiz = T.buildQuiz(stage, { rnd: seeded(seed) });
      assert.equal(quiz.length, 5, stage);
      for (const q of quiz) {
        assert.ok(q.answer >= 0 && q.answer < q.options.length, `${stage}: answer index`);
        assert.equal(new Set(q.options).size, q.options.length, `${stage}: distinct options`);
        if (stage === 'letters') assert.equal(ARABIC_LETTERS.find(([l]) => l === q.display)[1], q.options[q.answer]);
        if (stage === 'joining') assert.equal(q.answer === 1, T.NON_JOINING.includes(q.display));
      }
    }
  }
});

test('joining: six non-joining letters; positional forms use zero-width joiners only', () => {
  assert.deepEqual([...T.NON_JOINING].sort(), ['ا', 'د', 'ذ', 'ر', 'ز', 'و'].sort());
  const f = T.letterForms('ب');
  assert.equal(f.initial, 'ب\u200d');
  assert.equal(f.medial, '\u200dب\u200d');
  assert.equal(T.letterForms('د').initial, 'د');
  for (const form of Object.values(T.letterForms('ع'))) assert.equal(form.replaceAll('\u200d', ''), 'ع');
});

test('words: taken unchanged from the verified text; the first letter is right for every word', () => {
  const words = [];
  for (const a of AYAHS.filter((x) => [1, 112, 113, 114].includes(x.surah))) {
    for (const word of stripBasmala(a.text, a.surah, a.numberInSurah).split(' ')) words.push({ word, ref: `${a.surah}:${a.numberInSurah}` });
  }
  assert.equal(T.firstLetter('ٱلْحَمْدُ'), 'ا');
  assert.equal(T.firstLetter('قُلْ'), 'ق');
  assert.equal(T.firstLetter('رَبِّ'), 'ر');
  const all = new Set(AYAHS.filter((x) => [1, 112, 113, 114].includes(x.surah)).flatMap((a) => a.text.split(' ')));
  for (let seed = 1; seed < 20; seed += 1) {
    const quiz = T.buildQuiz('words', { words, rnd: seeded(seed) });
    assert.equal(quiz.length, 5);
    for (const q of quiz) {
      assert.ok(all.has(q.display), `"${q.display}" is a word of the verified text`);
      assert.equal(q.options[q.answer], T.firstLetter(q.display));
    }
  }
});

test('progress: stages completed, best score kept, unknown stages and corrupt data ignored', () => {
  store.clear();
  assert.equal(T.nextStage(), 'letters');
  T.completeStage('letters', 4, new Date(2026, 11, 20));
  T.completeStage('letters', 5, new Date(2026, 11, 21));
  T.completeStage('nope', 5);
  const p = T.loadProgress();
  assert.deepEqual(p.stages.letters, { done: '2026-12-20', best: 5 });
  assert.equal(p.stages.nope, undefined);
  assert.equal(T.nextStage(), 'harakat');
  store.set('tutorProgress', '{"stages":[1,2]}');
  assert.deepEqual(T.loadProgress().stages, {});
  store.set('tutorProgress', 'not json');
  assert.deepEqual(T.loadProgress().stages, {});
});
