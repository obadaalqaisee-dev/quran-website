// Every lesson text, quiz question, dhikr and scholar entry exists in the four languages.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ACADEMY_LESSONS, COURSES } from '../../assets/js/data/academy.js';
import { ADHKAR } from '../../assets/js/data/adhkar.js';
import { HARAKAT, JOURNEY_PATHS } from '../../assets/js/data/journey-paths.js';
import { DHIKR_MEANING, LESSON_TEXT } from '../../assets/js/data/lesson-i18n.js';
import { LESSONS, LESSON_SOURCE_NOTE } from '../../assets/js/data/prayer-lessons.js';
import { QUIZ_I18N } from '../../assets/js/data/prayer-quiz-i18n.js';
import { SCHOLARS, VERIFY_TOOLS } from '../../assets/js/data/scholar-resources.js';

const ARABIC = /[\u0621-\u064A]/;
const lessons = [...LESSONS, ...ACADEMY_LESSONS].filter((l) => !l.multilingual);
const complete = (v, name) => { assert.equal(v?.length, 3, name); for (const x of v) assert.ok(x.trim().length > 1, name); };

test('every text of every lesson is translated, and no translation is left without its Arabic text', () => {
  const texts = new Set([LESSON_SOURCE_NOTE]);
  for (const lesson of lessons) {
    for (const b of lesson.blocks || []) for (const x of [b.text, b.note, b.source, b.label, ...(b.items || []).flat()]) if (x && ARABIC.test(x)) texts.add(x);
  }
  for (const x of texts) complete(LESSON_TEXT[x], x);
  assert.deepEqual(Object.keys(LESSON_TEXT).filter((x) => !texts.has(x)), []);
});

test('every quiz question is translated with the same number of options', () => {
  for (const lesson of [...LESSONS, ...ACADEMY_LESSONS]) {
    if (!Array.isArray(lesson.quiz)) continue;
    lesson.quiz.forEach((question, i) => {
      for (const lang of ['en', 'es', 'fr']) {
        const [q, options, explain] = QUIZ_I18N[`${lesson.id}:${i}`]?.[lang] ?? [];
        assert.ok(q && explain, `${lesson.id}:${i} ${lang}`);
        assert.equal(options.length, question.options.length, `${lesson.id}:${i} ${lang}`);
      }
    });
  }
});

test('the meaning of every dhikr, and the scholars and sources, exist in the other languages', () => {
  for (const { text } of Object.values(ADHKAR).flat()) complete(DHIKR_MEANING[text], text);
  for (const s of SCHOLARS) for (const lang of ['ar', 'en', 'es', 'fr']) { assert.ok(s.bio[lang] && s.name[lang], `${s.id} ${lang}`); for (const r of s.resources) assert.ok(r.title[lang], `${r.id} ${lang}`); }
  for (const v of VERIFY_TOOLS) for (const lang of ['es', 'fr']) assert.ok(v.title[lang], v.id);
});

test('the Quran Journey, its quiz options and the academy courses exist in the four languages', () => {
  const missing = [];
  const walk = (o, path) => {
    if (!o || typeof o !== 'object') return;
    if ('ar' in o && ('en' in o || 'es' in o)) { for (const lang of ['en', 'es', 'fr']) if (!o[lang]?.length || (Array.isArray(o.ar) && o[lang].length !== o.ar.length)) missing.push(`${path}.${lang}`); return; }
    for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`);
  };
  walk({ JOURNEY_PATHS, HARAKAT, COURSES }, '');
  assert.deepEqual(missing, []);
});
