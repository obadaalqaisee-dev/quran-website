// Every interface language is complete: same keys as Arabic, and the prayer quizzes are translated.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGUAGES, translations } from '../../assets/js/data/translations.js';
import { LESSONS } from '../../assets/js/data/prayer-lessons.js';
import { QUIZ_I18N } from '../../assets/js/data/prayer-quiz-i18n.js';

test('every language has every interface key of the Arabic interface', () => {
  const keys = Object.keys(translations.ar);
  for (const lang of LANGUAGES) {
    const missing = keys.filter((k) => !(k in translations[lang]));
    assert.deepEqual(missing, [], lang);
  }
});

test('every prayer quiz question is translated, with the same number of options', () => {
  for (const lesson of LESSONS.filter((l) => Array.isArray(l.quiz))) {
    lesson.quiz.forEach((item, i) => {
      const entry = QUIZ_I18N[`${lesson.id}:${i}`];
      assert.ok(entry, `${lesson.id}:${i}`);
      for (const lang of ['en', 'es', 'fr']) {
        const [q, options, explain] = entry[lang];
        assert.ok(q && explain, `${lesson.id}:${i} ${lang}`);
        assert.equal(options.length, item.options.length, `${lesson.id}:${i} ${lang} options`);
        assert.doesNotMatch(`${q} ${options.join(' ')} ${explain}`, /[\u0600-\u06FF]{3,}/, `${lesson.id}:${i} ${lang} has no Arabic left`);
      }
    });
  }
  const known = new Set(LESSONS.flatMap((l) => (Array.isArray(l.quiz) ? l.quiz.map((_, i) => `${l.id}:${i}`) : [])));
  assert.deepEqual(Object.keys(QUIZ_I18N).filter((k) => !known.has(k)), [], 'no orphan translation');
});
