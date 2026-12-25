// «تعلم الصلاة الصحيحة» (prayer curriculum with a visual step-by-step tutorial, scholars and sources)
// and the Quran Learning Academy (courses). Progress is stored on this device under a new key.
//
// Quran citations are rendered from the verified Quran text (core/api.js getSurah), never typed in.
// Remote text is inserted with textContent only (h()).

import { getSurah } from '../core/api.js';
import { artImage, setArt } from '../core/art.js';
import { stripBasmala } from '../core/arabic.js';
import { $, delegateActions, h, localDateKey } from '../core/dom.js';
import { lessonText, lessonTranslation, onLessonTexts, quizTranslation } from '../core/lesson-texts.js';
import { applyTranslations, getLang, isArabic, onLanguageChange, t } from '../core/i18n.js';
import { closeDialog, onDialogOpen, openDialog } from '../core/modal.js';
import { surahName } from '../core/quran.js';
import { KEYS, getJSON, setJSON } from '../core/storage.js';
import { toast } from '../core/toast.js';
import { ACADEMY_LESSONS, COURSES, findLesson } from '../data/academy.js';
import { RAKAH_SEQUENCE } from '../data/lesson-steps.js';
import { LESSONS, LESSON_SOURCE_NOTE, POSTURES, WUDU_STEPS, allQuestions, dorarSearch } from '../data/prayer-lessons.js';
import { SCHOLARS, VERIFY_TOOLS } from '../data/scholar-resources.js';
import { translations } from '../data/translations.js';

// ----------------------------------------------------------------------------- progress store
export function loadLearning() {
  const raw = getJSON(KEYS.learning, null);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  return { lessons: obj(raw?.lessons), quizzes: obj(raw?.quizzes), resources: obj(raw?.resources), step: Number(raw?.step) || 0 };
}
const saveLearning = (data) => setJSON(KEYS.learning, data);

const listeners = new Set();
export const onLearningChange = (fn) => listeners.add(fn);
function changed() { for (const fn of listeners) fn(); renderAll(); }

export function learningStats() {
  const data = loadLearning();
  const prayerDone = LESSONS.filter((l) => data.lessons[l.id]).length;
  const allIds = [...new Set(COURSES.flatMap((c) => c.lessons))];
  const totalDone = allIds.filter((id) => data.lessons[id]).length;
  const coursesDone = COURSES.filter((c) => c.lessons.every((id) => data.lessons[id])).length;
  return { prayerDone, prayerTotal: LESSONS.length, totalDone, total: allIds.length, coursesDone, courses: COURSES.length };
}

// ----------------------------------------------------------------------------- helpers
const tx = (text) => lessonText(text, getLang());
const loc = (obj) => (obj ? obj[getLang()] ?? obj.en ?? obj.ar : '');
let actions = { readSurah: () => {}, openLab: () => {}, openPlan: () => {}, openSettings: () => {} };

function quranBlock(block) {
  const [s, a] = block.ref.split(':').map(Number);
  const text = h('p', { class: 'cite-text', lang: 'ar', dir: 'rtl', text: '…' });
  const ref = h('button', {
    class: 'cite-ref', type: 'button', text: isArabic() ? `${surahName(s)} ﴿${a}﴾` : `${surahName(s)} ${s}:${a}`, dir: isArabic() ? 'rtl' : 'ltr',
    on: { click: () => { closeDialog('lessonModal'); actions.readSurah(s, a - 1); } },
    attrs: { 'aria-label': `${t('learn_open_in_mushaf')}: ${surahName(s)} ${a}` },
  });
  getSurah(s).then((data) => {
    const ayah = data.ayahs.find((x) => x.numberInSurah === a);
    text.textContent = ayah ? `﴿${stripBasmala(ayah.text, s, a)}﴾` : t('learn_quran_unavailable');
  }).catch(() => { text.textContent = t('learn_quran_unavailable'); });
  return h('figure', { class: 'cite cite--quran' }, text, h('figcaption', {}, ref, block.note ? h('span', { class: 'muted small', text: ` — ${tx(block.note)}` }) : null));
}

function hadithBlock(block) {
  return h('figure', { class: 'cite cite--hadith' },
    h('p', { class: 'cite-text', lang: 'ar', dir: 'rtl', text: block.text }),
    lessonTranslation(block.text, getLang()) ? h('p', { class: 'cite-meaning', text: tx(block.text) }) : null,
    h('figcaption', {},
      h('strong', { text: tx(block.source) }),
      block.note ? h('span', { class: 'muted small', text: ` — ${tx(block.note)}` }) : null,
      ' ',
      h('a', {
        href: dorarSearch(block.search), target: '_blank', rel: 'noopener noreferrer', class: 'cite-link',
        text: t('learn_verify_hadith'),
      })));
}

/**
 * Illustrated steps: one large drawing, its numbered legend and the text of the step.
 * @param {Array} steps  POSTURES or WUDU_STEPS (data/prayer-lessons.js, data/lesson-steps.js)
 */
function stepper(steps, { remember = false, titleKey = 'learn_tutorial_title', labelKey = 'learn_steps_label' } = {}) {
  let i = remember ? Math.min(loadLearning().step, steps.length - 1) : 0;
  const img = artImage(steps[i].img);
  const title = h('h4', { class: 'stepper-title' });
  const badge = h('span', { class: 'stepper-badge' });
  const desc = h('p', { class: 'stepper-desc' });
  const legend = h('ol', { class: 'stepper-legend' });
  const note = h('p', { class: 'stepper-note' });
  const counter = h('span', { class: 'stepper-count small muted' });
  const dots = h('div', { class: 'stepper-dots', attrs: { role: 'group', 'aria-label': t(labelKey) } });
  const prev = h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('learn_prev') });
  const next = h('button', { class: 'btn btn-primary btn-small', type: 'button', text: t('learn_next') });
  const live = h('div', { class: 'stepper-text', attrs: { 'aria-live': 'polite' } }, h('p', { class: 'stepper-head' }, counter, badge), title, desc, legend, note);
  function show(k, { store = remember } = {}) {
    i = Math.max(0, Math.min(steps.length - 1, k));
    const step = steps[i];
    setArt(img, step.img);
    img.alt = `${loc(step.title)}: ${step.points.map((p, n) => `${n + 1}. ${loc(p)}`).join('؛ ')}`;
    if (!isArabic()) img.alt = img.alt.replaceAll('؛', ';');
    title.textContent = `${i + 1}. ${loc(step.title)}`;
    desc.textContent = loc(step);
    legend.replaceChildren(...step.points.map((p, n) => h('li', {}, h('span', { class: 'stepper-mark', text: String(n + 1), attrs: { 'aria-hidden': 'true' } }), h('span', { text: loc(p) }))));
    note.hidden = !step.note;
    note.replaceChildren(...(step.note ? [h('strong', { text: `${t('learn_diff_title')}: ` }), loc(step.note)] : []));
    badge.hidden = !step.times;
    badge.textContent = step.times ? t(`wudu_times_${step.times}`) : '';
    counter.textContent = t('learn_step_of', { n: i + 1, total: steps.length });
    prev.disabled = i === 0;
    next.disabled = i === steps.length - 1;
    for (const [k2, d] of [...dots.children].entries()) d.setAttribute('aria-current', k2 === i ? 'step' : 'false');
    if (store) { const data = loadLearning(); data.step = i; saveLearning(data); }
  }
  dots.replaceChildren(...steps.map((s, k) => h('button', {
    type: 'button', class: 'stepper-dot', text: String(k + 1), title: loc(s.title), attrs: { 'aria-label': `${k + 1}. ${loc(s.title)}` },
    on: { click: () => show(k) },
  })));
  prev.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  const root = h('div', { class: 'stepper', lang: getLang(), dir: isArabic() ? 'rtl' : 'ltr', attrs: { role: 'region', 'aria-roledescription': 'carousel', 'aria-label': t(titleKey) } },
    h('figure', { class: 'stepper-figure' }, img),
    h('div', { class: 'stepper-body' }, live, h('div', { class: 'stepper-nav' }, prev, next), dots));
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const forward = (e.key === 'ArrowLeft') === isArabic();
    show(i + (forward ? 1 : -1));
  });
  show(i, { store: false });
  return root;
}
/** Every step at a glance: numbered pictures that open the step below. `items`: [{ index, title, img, say? }]. */
function overview(stepperEl, items, labelKey) {
  const list = h('ol', { class: 'steps-overview', attrs: { 'aria-label': t(labelKey) } }, ...items.map((item, k) => h('li', {}, h('button', {
    type: 'button', class: 'overview-card',
    on: { click: () => { stepperEl.querySelectorAll('.stepper-dot')[item.index].click(); stepperEl.scrollIntoView({ block: 'nearest' }); } },
  }, artImage(item.img, { alt: '' }), h('span', { class: 'overview-num', text: String(k + 1) }), h('strong', { text: loc(item.title) }), item.say ? h('span', { class: 'overview-say', text: loc(item.say) }) : null))));
  return h('div', { class: 'illustrated' }, list, stepperEl);
}
const wuduOverview = () => overview(wuduStepper(), WUDU_STEPS.map((s, index) => ({ index, title: s.title, img: s.img })), 'wudu_steps_label');
function prayerOverview(options) {
  return overview(stepper(POSTURES, options), RAKAH_SEQUENCE.map(([id, say]) => {
    const index = POSTURES.findIndex((p) => p.id === id);
    return { index, title: POSTURES[index].title, img: POSTURES[index].img, say };
  }), 'learn_steps_label');
}
const wuduStepper = () => stepper(WUDU_STEPS, { titleKey: 'wudu_tutorial_title', labelKey: 'wudu_steps_label' });

function renderTutorials() {
  $('#wuduTutorial').replaceChildren(wuduOverview());
  $('#postureTutorial').replaceChildren(prayerOverview({ remember: true }));
}

function renderBlock(block) {
  switch (block.type) {
    case 'p': return h('p', { text: tx(block.text) });
    case 'ul': return h('ul', { class: 'lesson-list' }, ...block.items.map((x) => h('li', { text: tx(x) })));
    case 'ol': return h('ol', { class: 'lesson-list lesson-list--ordered' }, ...block.items.map((x) => h('li', { text: tx(x) })));
    case 'note': return h('p', { class: 'note', text: tx(block.text) });
    case 'diff': return h('aside', { class: 'diff-box' }, h('strong', { text: t('learn_diff_title') }), h('p', { text: tx(block.text) }));
    case 'quran': return quranBlock(block);
    case 'hadith': return hadithBlock(block);
    case 'tutorial': return stepper(POSTURES.slice(block.from, block.to + 1));
    case 'wudu': return wuduOverview();
    case 'facts': return h('dl', { class: 'facts' }, ...block.items.flatMap(([k, v]) => [h('dt', { text: tx(k) }), h('dd', { text: tx(v) })]));
    case 'action': return h('p', {}, h('button', {
      class: 'btn btn-soft btn-small', type: 'button', text: tx(block.label),
      on: { click: () => { closeDialog('lessonModal'); ({ lab: actions.openLab, plan: actions.openPlan, adhkar: () => openDialog('adhkarModal'), settings: actions.openSettings })[block.target]?.(); } },
    }));
    // Blocks of the migrated «صفة صلاة النبي ﷺ» lesson: original strings, translated by the i18n system
    // (data-i18n; applyTranslations() handles their static <strong> markup).
    case 'i18n': return h('p', { class: 'modal-lead', dataset: { i18n: block.key } });
    case 'i18nStep': return h('div', { class: 'prayer-step' },
      artImage(block.img, { alt: '' }),
      h('div', {}, h('h3', { dataset: { i18n: block.title } }), h('p', { dataset: { i18n: block.desc } })));
    case 'video': return h('div', { class: 'video-card' },
      h('h3', { dataset: { i18n: block.titleKey } }),
      h('p', { class: 'muted', dataset: { i18n: block.descKey } }),
      h('a', { class: 'video-link', href: block.url, target: '_blank', rel: 'noopener noreferrer', attrs: { 'aria-label': t('video_title') } },
        h('img', { src: block.thumb, alt: '', width: 480, height: 360, loading: 'lazy', decoding: 'async' }),
        h('span', { class: 'video-play', attrs: { 'aria-hidden': 'true' } })),
      h('p', { class: 'video-hint', dataset: { i18n: block.hintKey } }));
    default: return null;
  }
}

// ----------------------------------------------------------------------------- quiz
/** A quiz question in the interface language (the answer index is shared); Arabic when no translation exists. */
export function localQuestion(item, key) {
  const tr = !isArabic() && quizTranslation(key);
  return tr ? { ...item, q: tr[0], options: tr[1], explain: tr[2], lang: null } : { ...item, lang: isArabic() ? null : 'ar' };
}

function quizView(lessonId, questions) {
  const box = h('section', { class: 'quiz', attrs: { 'aria-labelledby': `quiz-${lessonId}` } },
    h('h3', { id: `quiz-${lessonId}`, text: t('learn_quiz_title') }));
  let answered = 0;
  let correct = 0;
  const result = h('p', { class: 'quiz-result', attrs: { role: 'status' } });
  questions.forEach((original, qi) => {
    const item = localQuestion(original, original.from ? `${original.from}:${original.index}` : `${lessonId}:${qi}`);
    const fb = h('p', { class: 'quiz-feedback small', attrs: { 'aria-live': 'polite' } });
    const buttons = item.options.map((opt, oi) => h('button', {
      type: 'button', class: 'quiz-option', text: opt, dataset: { q: qi, o: oi },
      on: {
        click: (e) => {
          const group = e.currentTarget.parentElement;
          if (group.dataset.done) return;
          group.dataset.done = '1';
          const ok = oi === item.answer;
          answered += 1;
          if (ok) correct += 1;
          for (const b of group.children) {
            b.disabled = true;
            if (Number(b.dataset.o) === item.answer) b.classList.add('is-correct');
          }
          if (!ok) e.currentTarget.classList.add('is-wrong');
          fb.textContent = `${ok ? t('learn_quiz_right') : t('learn_quiz_wrong')} ${item.explain}`;
          fb.className = `quiz-feedback small ${ok ? 'ok' : 'bad'}`;
          if (answered === questions.length) {
            const data = loadLearning();
            data.quizzes[lessonId] = { score: correct, total: questions.length, date: localDateKey() };
            saveLearning(data);
            result.textContent = t('learn_quiz_score', { score: correct, total: questions.length });
            changed();
          }
        },
      },
    }));
    box.append(h('fieldset', { class: 'quiz-q', attrs: item.lang ? { lang: 'ar', dir: 'rtl' } : {} },
      h('legend', { text: `${qi + 1}. ${item.q}` }),
      h('div', { class: 'quiz-options' }, ...buttons), fb));
  });
  const prev = loadLearning().quizzes[lessonId];
  if (prev) result.textContent = t('learn_quiz_previous', { score: prev.score, total: prev.total });
  box.append(result);
  return box;
}

// ----------------------------------------------------------------------------- lesson dialog
let current = null;

export function openLesson(id) {
  const lesson = findLesson(id);
  if (!lesson) return;
  current = id;
  const body = $('#lessonBody');
  $('#lessonTitle').textContent = `${lesson.icon} ${loc(lesson.title)}`;
  const parts = [];
  const content = lesson.multilingual
    ? h('div', { class: 'lesson-content prose' }, ...lesson.blocks.map(renderBlock).filter(Boolean))
    : h('div', { class: 'lesson-content prose' }, ...lesson.blocks.map(renderBlock).filter(Boolean));
  if (lesson.multilingual) applyTranslations(content);
  parts.push(content);
  if (LESSONS.includes(lesson) && lesson.category !== 'quiz') parts.push(h('p', { class: 'small muted', text: tx(LESSON_SOURCE_NOTE) }));
  const questions = lesson.quiz === 'all' ? allQuestions() : lesson.quiz;
  if (questions?.length) parts.push(quizView(id, questions));
  const related = SCHOLARS.flatMap((s) => s.resources.filter((r) => r.topic === id).map((r) => ({ r, s })));
  if (related.length) {
    parts.push(h('section', { class: 'related' }, h('h3', { text: t('learn_related_resources') }),
      h('ul', { class: 'resource-list' }, ...related.map(({ r, s }) => resourceItem(r, s)))));
  }
  body.replaceChildren(...parts);
  renderLessonButton();
  openDialog('lessonModal');
  body.scrollTop = 0;
}

function renderLessonButton() {
  const done = !!loadLearning().lessons[current];
  const btn = $('#lessonDone');
  btn.textContent = done ? t('learn_done_state') : t('learn_mark_done');
  btn.setAttribute('aria-pressed', String(done));
}

// ----------------------------------------------------------------------------- course dialog
function openCourse(id) {
  const course = COURSES.find((c) => c.id === id);
  if (!course) return;
  const data = loadLearning();
  const done = course.lessons.filter((l) => data.lessons[l]).length;
  $('#courseTitle').textContent = `${course.icon} ${loc(course.title)}`;
  const fill = h('span');
  fill.style.width = `${Math.round((done / course.lessons.length) * 100)}%`;
  $('#courseBody').replaceChildren(
    h('h3', { class: 'small', text: t('academy_objectives') }),
    h('p', { text: loc(course.objectives) }),
    h('div', { class: 'progress', attrs: { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(course.lessons.length), 'aria-valuenow': String(done), 'aria-label': t('academy_progress') } }, fill),
    h('p', { class: 'small muted', text: t('academy_progress_text', { done, total: course.lessons.length }) }),
    done === course.lessons.length ? h('p', { class: 'badge badge--ok', text: t('academy_completed') }) : null,
    h('ol', { class: 'course-lessons' }, ...course.lessons.map((lid) => {
      const lesson = findLesson(lid);
      const quiz = data.quizzes[lid];
      return h('li', {},
        h('button', { type: 'button', class: 'course-lesson', dataset: { action: 'lesson', id: lid } },
          h('span', { attrs: { 'aria-hidden': 'true' }, text: lesson.icon }),
          h('span', { class: 'course-lesson-title', text: loc(lesson.title) }),
          h('span', { class: `status-pill${data.lessons[lid] ? ' is-done' : ''}`, text: data.lessons[lid] ? t('learn_status_done') : t('learn_status_todo') }),
          quiz ? h('span', { class: 'small muted', text: ` ${quiz.score}/${quiz.total}` }) : null));
    })),
    h('p', { class: 'note', text: t('academy_disclaimer') }),
  );
  openDialog('courseModal');
}

// ----------------------------------------------------------------------------- page rendering
function resourceItem(r, scholar) {
  const status = r.kind === 'video' && r.status === 'official' ? t('learn_status_channel') : t(`learn_status_${r.status}`);
  const visited = loadLearning().resources[r.id];
  return h('li', { class: 'resource' },
    h('span', { class: 'resource-kind', attrs: { 'aria-hidden': 'true' }, text: { video: '🎬', site: '🌐', book: '📚' }[r.kind] || '🔗' }),
    h('div', {},
      h('a', {
        href: r.url, target: '_blank', rel: 'noopener noreferrer', text: loc(r.title),
        dataset: { resource: r.id },
      }),
      h('p', { class: 'small muted' },
        scholar ? `${loc(scholar.name)} · ` : '',
        h('span', { class: `status-pill status-pill--${r.status}`, text: status }),
        visited ? h('span', { class: 'status-pill is-done', text: t('learn_visited') }) : null)));
}

function renderLessons() {
  const data = loadLearning();
  $('#lessonGrid').replaceChildren(...LESSONS.map((l, i) => h('button', {
    type: 'button', class: `lesson-card${data.lessons[l.id] ? ' is-done' : ''}`, dataset: { action: 'lesson', id: l.id },
  },
  h('span', { class: 'lesson-num', text: String(i + 1) }),
  h('span', { class: 'lesson-icon', attrs: { 'aria-hidden': 'true' }, text: l.icon }),
  h('strong', { text: loc(l.title) }),
  h('small', { text: loc(l.summary) }),
  h('span', { class: `status-pill${data.lessons[l.id] ? ' is-done' : ''}`, text: data.lessons[l.id] ? t('learn_status_done') : t('learn_status_todo') }))));
  const { prayerDone, prayerTotal } = learningStats();
  $('#learnProgressText').textContent = t('learn_progress', { done: prayerDone, total: prayerTotal });
  $('#learnProgressBar').style.width = `${Math.round((prayerDone / prayerTotal) * 100)}%`;
  $('#learnProgress').setAttribute('aria-valuenow', String(Math.round((prayerDone / prayerTotal) * 100)));
}

function renderScholars() {
  $('#scholarGrid').replaceChildren(...SCHOLARS.map((s) => h('article', { class: 'scholar-card' },
    h('h3', { text: loc(s.name) }),
    s.years ? h('p', { class: 'small muted', text: `${s.years} ${t('hijri_suffix')}` }) : null,
    h('p', { class: 'scholar-bio', text: loc(s.bio) }),
    h('ul', { class: 'resource-list' }, ...s.resources.map((r) => resourceItem(r, null))))));
  $('#verifyTools').replaceChildren(...VERIFY_TOOLS.map((v) => h('li', {}, h('a', { href: v.url, target: '_blank', rel: 'noopener noreferrer', text: loc(v.title) }))));
}

function renderCourses() {
  const data = loadLearning();
  $('#courseGrid').replaceChildren(...COURSES.map((c) => {
    const done = c.lessons.filter((l) => data.lessons[l]).length;
    const fill = h('span');
    fill.style.width = `${Math.round((done / c.lessons.length) * 100)}%`;
    return h('button', { type: 'button', class: 'course-card', dataset: { action: 'course', id: c.id } },
      h('span', { class: 'tool-icon', attrs: { 'aria-hidden': 'true' }, text: c.icon }),
      h('strong', { text: loc(c.title) }),
      h('small', { text: t('academy_lessons_count', { n: c.lessons.length }) }),
      h('span', { class: 'progress progress--thin', attrs: { 'aria-hidden': 'true' } }, fill),
      h('small', { class: 'muted', text: done === c.lessons.length ? t('academy_completed') : t('academy_progress_text', { done, total: c.lessons.length }) }));
  }));
}

function renderAll() {
  renderLessons();
  renderCourses();
  renderScholars();
}

export function initLearn(handlers) {
  actions = { ...actions, ...handlers };
  renderTutorials();
  const section = $('#learnSection');
  delegateActions(section, { lesson: (el) => openLesson(el.dataset.id) });
  delegateActions($('#academySection'), { course: (el) => openCourse(el.dataset.id) });
  delegateActions($('#courseModal'), { lesson: (el) => openLesson(el.dataset.id) });
  // Remember which external resources were opened (learning progress for the sources panel).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-resource]');
    if (!a) return;
    const data = loadLearning();
    data.resources[a.dataset.resource] = localDateKey();
    saveLearning(data);
  });
  $('#lessonDone').addEventListener('click', () => {
    if (!current) return;
    const data = loadLearning();
    if (data.lessons[current]) delete data.lessons[current];
    else { data.lessons[current] = localDateKey(); toast(t('learn_marked_done')); }
    saveLearning(data);
    renderLessonButton();
    changed();
  });
  onDialogOpen('courseModal', () => {});
  const redraw = () => {
    renderTutorials();
    renderAll();
    if (current && $('#lessonModal').open) openLesson(current);
  };
  onLanguageChange(redraw);
  onLessonTexts(redraw);
  renderAll();
}

/** Searchable index of lessons (used by the Islamic search). */
export function lessonIndex() {
  return [...LESSONS, ...ACADEMY_LESSONS].map((l) => ({
    id: l.id, icon: l.icon, title: l.title,
    text: [l.title.ar, l.title.en, ...(l.blocks || []).flatMap((b) => [b.text, ...(b.items || []), b.note].filter(Boolean)),
      ...(l.blocks || []).flatMap((b) => [b.key, b.title, b.desc].filter((k) => k && translations.ar[k]).map((k) => translations.ar[k].replace(/<[^>]+>/g, ''))),
      ...(l.blocks || []).filter((b) => b.type === 'facts').flatMap((b) => b.items.flat())].join(' '),
  }));
}
