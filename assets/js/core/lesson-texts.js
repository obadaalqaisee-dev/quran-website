// The translations of the lessons, adhkar meanings and quizzes: loaded only for a visitor who uses English, Spanish or
// French (the originals are Arabic). Until they are there, the Arabic text is shown.

import { getLang, onLanguageChange } from './i18n.js';

let texts = null;
let quiz = null;
let loading = null;
const waiting = new Set();

/** Load the translations when `lang` needs them. Never rejects: without a connection the Arabic text stays. */
export function loadLessonTexts(lang) {
  if (lang === 'ar' || texts) return Promise.resolve();
  loading ??= Promise.all([import('../data/lesson-i18n.js'), import('../data/prayer-quiz-i18n.js')])
    .then(([lessons, questions]) => { texts = lessons; quiz = questions.QUIZ_I18N; for (const fn of waiting) fn(); })
    .catch(() => { loading = null; });
  return loading;
}
onLanguageChange((lang) => { loadLessonTexts(lang); });

/** Run `fn` when the translations arrive after the page was drawn (the language was changed). */
export const onLessonTexts = (fn) => { waiting.add(fn); };

export const lessonText = (text, lang = getLang()) => texts?.lessonText(text, lang) ?? text;
export const lessonTranslation = (text, lang = getLang()) => texts?.lessonTranslation(text, lang) ?? null;
export const dhikrMeaning = (text, lang = getLang()) => texts?.dhikrMeaning(text, lang) ?? null;
export const quizTranslation = (key, lang = getLang()) => quiz?.[key]?.[lang] ?? null;
