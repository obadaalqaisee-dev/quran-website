// Every interface language is complete: same keys as Arabic, and the prayer quizzes are translated.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGUAGES, translations } from '../../assets/js/data/translations.js';
import { ACADEMY_LESSONS } from '../../assets/js/data/academy.js';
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
  const known = new Set([...LESSONS, ...ACADEMY_LESSONS].flatMap((l) => (Array.isArray(l.quiz) ? l.quiz.map((_, i) => `${l.id}:${i}`) : [])));
  assert.deepEqual(Object.keys(QUIZ_I18N).filter((k) => !known.has(k)), [], 'no orphan translation');
});

test('assistant: every answer exists in the four languages and every question finds its own answer', async () => {
  const { SITE_KB, ISLAMIC_KB } = await import('../../assets/js/data/assistant-kb-i18n.js');
  const { buildIndex, respond } = await import('../../assets/js/core/conversation.js');
  const all = [...SITE_KB, ...ISLAMIC_KB];
  const index = buildIndex(all);
  for (const e of all) {
    for (const lang of ['ar', 'en', 'es', 'fr']) {
      assert.ok(e.q[lang] && e.a[lang], `${e.id} ${lang}`);
      assert.equal(respond(index, e.q[lang]).entries?.[0]?.entry.id, e.id, `${lang}: ${e.q[lang]}`);
    }
  }
});

test('assistant: paraphrases, dialects, typos and four languages; off-topic questions get no answer', async () => {
  const { SITE_KB, ISLAMIC_KB } = await import('../../assets/js/data/assistant-kb-i18n.js');
  const { buildIndex, respond } = await import('../../assets/js/core/conversation.js');
  const index = buildIndex([...SITE_KB, ...ISLAMIC_KB]);
  const cases = [
    ['ابي اقرأ قرآن', 'read-quran'], ['بدي اسمع القران بصوت شيخ', 'audio-listen'], ['كيف احفض القران', 'memo-start'],
    ['متى صلاة الظهر', 'pt-where'], ['مواعيد الصلاه', 'pt-where'], ['علمني الصلاة', 'pl-learn'], ['كيف ادخل الاسلام', 'nm-become'],
    ['الصوت ما يشتغل', 'tr-audio'], ['الوضع المظلم', 'st-dark'], ['teach me salat', 'pl-learn'], ['prayr times', 'pt-where'],
    ['recitors', 'audio-reciters'], ['pilars of islam', 'is-pillars-islam'], ['i want to convert to islam', 'nm-become'],
    ['how do i memorise the koran', 'memo-start'], ['tasbih counter', 'ts-where'], ['como hago la ablucion', 'is-wudu|wudu-learn'],
    ['horarios de oracion', 'pt-where'], ['como hacerme musulman', 'nm-become'], ['recuerdos de la manana', 'ad-where'],
    ['quien es jesus en el islam', 'is-jesus'], ['horaires de priere', 'pt-where'], ['comment faire les ablutions', 'is-wudu|wudu-learn'],
    ['invocations du matin', 'ad-where'], ['le jeune du ramadan', 'is-fasting'], ['who are you', 'as-what'],
  ];
  for (const [q, want] of cases) assert.ok(want.split('|').includes(respond(index, q).entries?.[0]?.entry.id), q);
  for (const q of ['who won the world cup', 'horaires de train', 'time in tokyo', 'كيف اطبخ الرز', 'como esta el tiempo', '<img src=x onerror=alert(1)>', 'learn python programming']) {
    assert.notEqual(respond(index, q).kind, 'answer', q);
  }
});
