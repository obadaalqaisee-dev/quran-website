// «المعلم القرآني» Interactive Quran tutor — eight stages inside the academy page (#/academy/tutor), linked from the
// Quran Journey's reading path.
//
// Content policy:
//  * letters and vowel marks reuse the Journey's tables (data/journey-paths.js); joining rules are the standard
//    script rules (six letters never join the following letter);
//  * every Quranic word and verse comes from the verified text at run time (getSurah: Al-Fatihah, Al-Ikhlas,
//    Al-Falaq, An-Nas) — nothing is typed by hand here;
//  * listening uses the site's existing per-ayah recitation (Mishary Alafasy); there is no audio for single letters,
//    and the page says so instead of imitating one;
//  * recitation practice opens the existing memorisation lab, which checks words only — the page states plainly that
//    it does not assess tajweed and is no substitute for a teacher.
// Progress: new key tutorProgress { v: 1, stages: { id: { done: 'YYYY-MM-DD', best } } } (in backup/restore).

import { AYAH_AUDIO, getSurah } from '../core/api.js';
import { stripBasmala } from '../core/arabic.js';
import { h, localDateKey } from '../core/dom.js';
import { getLang, onLanguageChange, t } from '../core/i18n.js';
import { KEYS, getJSON, setJSON, setString } from '../core/storage.js';
import { ARABIC_LETTERS, HARAKAT } from '../data/journey-paths.js';

export const STAGES = Object.freeze(['letters', 'harakat', 'joining', 'words', 'verses', 'listening', 'practice', 'tajweed']);
/** Letters that never join the letter after them (they join only the one before). */
export const NON_JOINING = Object.freeze(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);
const ZWJ = '\u200d';
export const QUIZ_LENGTH = 5;
export const PASS_MARK = 4;

const el = {};
const state = { stage: null, quiz: null, actions: { readSurah: () => {}, openLab: () => {}, practiceAyah: () => {}, openLesson: () => {} }, surahs: {}, repeat: null };

// ------------------------------------------------------------------ progress
export function loadProgress() {
  const p = getJSON(KEYS.tutor, null);
  const stages = p && typeof p.stages === 'object' && !Array.isArray(p.stages) ? p.stages : {};
  return { v: 1, stages: Object.fromEntries(Object.entries(stages).filter(([id, v]) => STAGES.includes(id) && v && typeof v === 'object')) };
}
export function completeStage(id, best = null, now = new Date()) {
  if (!STAGES.includes(id)) return loadProgress();
  const p = loadProgress();
  const prev = p.stages[id] || {};
  p.stages[id] = { done: prev.done || localDateKey(now), best: Math.max(Number(prev.best) || 0, Number(best) || 0) || undefined };
  setJSON(KEYS.tutor, p);
  document.dispatchEvent(new CustomEvent('tutorprogress', { detail: { stage: id } }));
  return p;
}
export const nextStage = (p = loadProgress()) => STAGES.find((id) => !p.stages[id]) ?? null;

// ------------------------------------------------------------------ helpers (pure, unit-tested)
/** Positional forms of a letter, rendered by the browser's own shaping with zero-width joiners. */
export function letterForms(ch) {
  const joins = !NON_JOINING.includes(ch);
  return { isolated: ch, initial: joins ? `${ch}${ZWJ}` : ch, medial: joins ? `${ZWJ}${ch}${ZWJ}` : `${ZWJ}${ch}`, final: `${ZWJ}${ch}` };
}
const BASE_ALIF = { 'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' };
/** First letter of a word (without marks), alif forms reduced to ا; null if not one of the 28 letters. */
export function firstLetter(word) {
  for (const ch of Array.from(word)) {
    if (/\p{M}/u.test(ch) || ch === 'ـ') continue;
    const base = BASE_ALIF[ch] ?? ch;
    return ARABIC_LETTERS.some(([l]) => l === base) ? base : null;
  }
  return null;
}
function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pickOptions = (answer, pool, rnd) => shuffle([answer, ...shuffle(pool.filter((x) => x !== answer), rnd).slice(0, 2)], rnd);

/** Exercise questions for a stage: [{ prompt, display, options: [label], answer: index }]. */
export function buildQuiz(stage, { words = [], rnd = Math.random } = {}) {
  const name = (row) => (getLang() === 'ar' ? row[1] : row[2]);
  if (stage === 'letters') {
    return shuffle(ARABIC_LETTERS, rnd).slice(0, QUIZ_LENGTH).map((row) => {
      const opts = pickOptions(name(row), ARABIC_LETTERS.map(name), rnd);
      return { prompt: t('tu_q_letter'), display: row[0], options: opts, answer: opts.indexOf(name(row)) };
    });
  }
  if (stage === 'harakat') {
    const marks = HARAKAT.slice(0, 8); // short vowels, sukun, shadda, tanween (shown on several letters)
    return shuffle(marks, rnd).slice(0, QUIZ_LENGTH).map((row, i) => {
      const letter = ARABIC_LETTERS[(i * 7 + 2) % ARABIC_LETTERS.length][0];
      const label = (r) => r[1][getLang() === 'ar' ? 'ar' : 'en'];
      const opts = pickOptions(label(row), marks.map(label), rnd);
      return { prompt: t('tu_q_haraka'), display: row[0].replace('ب', letter === 'ا' ? 'ب' : letter), options: opts, answer: opts.indexOf(label(row)) };
    });
  }
  if (stage === 'joining') {
    return shuffle(ARABIC_LETTERS, rnd).slice(0, QUIZ_LENGTH).map(([ch]) => {
      const opts = [t('tu_yes'), t('tu_no')];
      return { prompt: t('tu_q_join'), display: ch, options: opts, answer: NON_JOINING.includes(ch) ? 1 : 0 };
    });
  }
  if (stage === 'words') {
    return shuffle(words.filter((w) => firstLetter(w.word)), rnd).slice(0, QUIZ_LENGTH).map((w) => {
      const answer = firstLetter(w.word);
      const opts = pickOptions(answer, ARABIC_LETTERS.map(([l]) => l), rnd);
      return { prompt: t('tu_q_first_letter'), display: w.word, ref: w.ref, options: opts, answer: opts.indexOf(answer) };
    });
  }
  return [];
}

// ------------------------------------------------------------------ verified text
async function surah(n) {
  state.surahs[n] ??= getSurah(n).then((d) => d.ayahs);
  try { return await state.surahs[n]; } catch (err) { delete state.surahs[n]; throw err; }
}
/** Words of the verified text of Al-Fatihah and the last three surahs, with their reference. */
async function practiceWords() {
  const out = [];
  for (const n of [1, 112, 113, 114]) {
    for (const a of await surah(n)) {
      for (const word of stripBasmala(a.text, n, a.numberInSurah).split(' ')) {
        if (Array.from(word).filter((c) => !/\p{M}/u.test(c)).length >= 2) out.push({ word, ref: `${n}:${a.numberInSurah}` });
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ rendering
function renderList() {
  const p = loadProgress();
  const next = nextStage(p);
  const done = STAGES.filter((id) => p.stages[id]).length;
  el.progress.textContent = t('tu_progress', { done, total: STAGES.length });
  el.bar.style.width = `${Math.round((done / STAGES.length) * 100)}%`;
  el.bar.parentElement.setAttribute('aria-valuenow', String(done));
  el.list.replaceChildren(...STAGES.map((id, i) => h('li', {
    class: `tutor-stage${p.stages[id] ? ' is-done' : ''}${id === next ? ' is-next' : ''}${id === state.stage ? ' is-open' : ''}`,
  }, h('button', {
    type: 'button', class: 'tutor-stage-btn', dataset: { stage: id },
    attrs: { 'aria-expanded': String(id === state.stage), 'aria-controls': 'tutorPanel' },
    on: { click: () => openStage(id) },
  }, h('span', { class: 'tutor-num', text: p.stages[id] ? '✓' : String(i + 1), attrs: { 'aria-hidden': 'true' } }),
  h('span', { class: 'tutor-stage-text' }, h('strong', { text: t(`tu_${id}`) }), h('small', { text: p.stages[id] ? t('tu_done_on', { date: p.stages[id].done }) : id === next ? t('tu_next') : t(`tu_${id}_goal`) }))))));
}

function quizView(stage, questions) {
  state.quiz = { stage, questions, index: 0, score: 0 };
  const box = h('div', { class: 'tutor-quiz', attrs: { 'aria-live': 'polite' } });
  const show = () => {
    const qz = state.quiz;
    if (qz.index >= qz.questions.length) {
      const passed = qz.score >= PASS_MARK;
      if (passed) completeStage(stage, qz.score);
      box.replaceChildren(
        h('p', { class: `tutor-result${passed ? ' is-pass' : ''}`, text: t(passed ? 'tu_pass' : 'tu_retry_msg', { score: qz.score, total: qz.questions.length }) }),
        h('button', { type: 'button', class: 'btn btn-soft btn-small', text: t('tu_again'), on: { click: () => openStage(stage) } }),
      );
      renderList();
      return;
    }
    const q = qz.questions[qz.index];
    const feedback = h('p', { class: 'tutor-feedback', attrs: { role: 'status' } });
    const buttons = q.options.map((label, i) => h('button', {
      type: 'button', class: 'btn btn-soft tutor-option', text: label, lang: /[\u0600-\u06FF]/.test(label) ? 'ar' : undefined,
      on: {
        click: () => {
          for (const b of buttons) b.disabled = true;
          const ok = i === q.answer;
          if (ok) qz.score += 1;
          buttons[q.answer].classList.add('is-correct');
          if (!ok) buttons[i].classList.add('is-wrong');
          feedback.textContent = ok ? t('tu_correct') : t('tu_wrong', { answer: q.options[q.answer] });
          next.hidden = false;
          next.focus();
        },
      },
    }));
    const next = h('button', { type: 'button', class: 'btn btn-primary btn-small', hidden: true, text: t('tu_continue'), on: { click: () => { qz.index += 1; show(); } } });
    box.replaceChildren(
      h('p', { class: 'small muted', text: t('tu_question', { n: qz.index + 1, total: qz.questions.length }) }),
      h('p', { class: 'tutor-prompt', text: q.prompt }),
      h('p', { class: 'tutor-display', lang: 'ar', dir: 'rtl', text: q.display }),
      ...(q.ref ? [h('p', { class: 'small muted', text: t('tu_from', { ref: q.ref }) })] : []),
      h('div', { class: 'tutor-options' }, ...buttons), feedback, next,
    );
  };
  show();
  return box;
}

function playAyahs(list, times, status) {
  // Guided listening: each ayah `times` times with the site's per-ayah recitation.
  const audio = el.audio;
  let i = 0; let count = 0;
  state.repeat = { stop: () => { audio.pause(); audio.onended = null; } };
  const playOne = () => {
    if (i >= list.length) { status.textContent = t('tu_listen_done'); completeStage('listening'); renderList(); return; }
    status.textContent = t('tu_listen_now', { ayah: list[i].numberInSurah, n: count + 1, times });
    audio.src = AYAH_AUDIO(list[i].id);
    audio.play().catch(() => { status.textContent = t('tu_audio_failed'); });
  };
  audio.onended = () => { count += 1; if (count >= times) { count = 0; i += 1; } playOne(); };
  audio.onerror = () => { status.textContent = t('tu_audio_failed'); };
  playOne();
}

async function stageBody(id) {
  const parts = [h('p', { text: t(`tu_${id}_lesson`) })];
  if (id === 'letters') {
    parts.push(h('ul', { class: 'letters-grid' }, ...ARABIC_LETTERS.map(([ch, ar, en]) => h('li', { class: 'letter-cell' },
      h('span', { class: 'letter-glyph', lang: 'ar', text: ch }), h('span', { class: 'small', text: getLang() === 'ar' ? ar : en })))));
    parts.push(h('p', { class: 'small muted', text: t('tu_no_letter_audio') }), quizView(id, buildQuiz(id)));
  } else if (id === 'harakat') {
    parts.push(h('ul', { class: 'letters-grid letters-grid--harakat' }, ...HARAKAT.map(([form, name, sound]) => h('li', { class: 'letter-cell' },
      h('span', { class: 'letter-glyph', lang: 'ar', text: form }), h('span', { class: 'small', text: `${name[getLang() === 'ar' ? 'ar' : 'en']} · ${sound}` })))));
    parts.push(quizView(id, buildQuiz(id)));
  } else if (id === 'joining') {
    const sample = ['ب', 'ج', 'س', 'ع', 'ه', 'د', 'ر', 'و'];
    parts.push(h('table', { class: 'tutor-forms' },
      h('thead', {}, h('tr', {}, ...['tu_form_isolated', 'tu_form_initial', 'tu_form_medial', 'tu_form_final'].map((k) => h('th', { scope: 'col', text: t(k) })))),
      h('tbody', {}, ...sample.map((ch) => { const f = letterForms(ch); return h('tr', {}, ...[f.isolated, f.initial, f.medial, f.final].map((x) => h('td', { lang: 'ar', text: x }))); }))));
    parts.push(h('p', { class: 'small', text: t('tu_non_joining', { letters: NON_JOINING.join(' ') }) }), quizView(id, buildQuiz(id)));
  } else if (id === 'words') {
    try {
      parts.push(quizView(id, buildQuiz(id, { words: await practiceWords() })));
      parts.push(h('p', { class: 'small muted', text: t('tu_words_source') }));
    } catch { parts.push(h('p', { class: 'error-state', text: t('tu_text_failed') })); }
  } else if (id === 'verses') {
    try {
      const ayahs = await surah(112);
      const list = h('ol', { class: 'tutor-verses' }, ...ayahs.map((a) => h('li', {},
        h('p', { class: 'tutor-verse', lang: 'ar', dir: 'rtl', text: stripBasmala(a.text, 112, a.numberInSurah) }),
        h('button', { type: 'button', class: 'btn btn-soft btn-small', text: t('tu_listen_verse'), on: { click: () => { el.audio.onended = null; el.audio.src = AYAH_AUDIO(a.id); el.audio.play().catch(() => {}); } } }))));
      parts.push(h('p', { class: 'small muted', text: t('tu_verses_how') }), list,
        h('button', { type: 'button', class: 'btn btn-primary btn-small', text: t('tu_verses_done'), on: { click: () => { completeStage('verses'); renderList(); openStage('listening'); } } }),
        h('p', {}, h('button', { type: 'button', class: 'link-btn', text: t('tu_more_surahs'), on: { click: () => state.actions.readSurah(113, null, { play: false }) } })));
    } catch { parts.push(h('p', { class: 'error-state', text: t('tu_text_failed') })); }
  } else if (id === 'listening') {
    const status = h('p', { class: 'small', attrs: { role: 'status' } });
    const times = h('select', { class: 'reciter-select reciter-select--compact', id: 'tutorTimes' }, ...[1, 3, 5].map((n) => h('option', { value: String(n), text: t('tu_times', { n }), selected: n === 3 })));
    parts.push(h('label', { class: 'field' }, h('span', { class: 'field-label', text: t('tu_repeat_each') }), times),
      h('p', {}, h('button', {
        type: 'button', class: 'btn btn-primary btn-small', id: 'tutorListenStart', text: t('tu_listen_start'),
        on: { click: async () => { try { playAyahs(await surah(1), Number(times.value), status); } catch { status.textContent = t('tu_text_failed'); } } },
      }), ' ', h('button', { type: 'button', class: 'btn btn-soft btn-small', text: t('tu_stop'), on: { click: () => state.repeat?.stop() } })), status);
  } else if (id === 'practice') {
    parts.push(h('p', { class: 'note', text: t('tu_practice_limit') }),
      h('button', { type: 'button', class: 'btn btn-primary btn-small', text: t('tu_open_lab'), on: { click: () => { completeStage('practice'); state.actions.practiceAyah(1, 1); } } }));
  } else if (id === 'tajweed') {
    parts.push(h('div', { class: 'tutor-actions' },
      h('button', { type: 'button', class: 'btn btn-soft btn-small', text: t('tu_open_tajweed_lesson'), on: { click: () => state.actions.openLesson('tajweed-intro') } }),
      h('button', {
        type: 'button', class: 'btn btn-primary btn-small', text: t('tu_try_tajweed'),
        on: { click: () => { setString(KEYS.tajweed, '1'); completeStage('tajweed'); state.actions.readSurah(1, null, { play: false }); } },
      })), h('p', { class: 'small muted', text: t('tu_teacher_note') }));
  }
  return parts;
}

export async function openStage(id) {
  if (!STAGES.includes(id)) return;
  state.repeat?.stop();
  state.stage = id;
  renderList();
  el.panel.hidden = false;
  el.panelTitle.textContent = t(`tu_${id}`);
  el.panelBody.replaceChildren(h('p', { class: 'small muted', text: t('tu_loading') }));
  const body = await stageBody(id);
  if (state.stage !== id) return;
  el.panelBody.replaceChildren(...body);
  el.panelTitle.focus({ preventScroll: false });
}

export function showTutor() {
  el.root?.scrollIntoView({ block: 'start' });
  openStage(state.stage || nextStage() || STAGES[0]);
}

export function initTutor(actions = {}) {
  el.root = document.getElementById('tutorSection');
  if (!el.root) return;
  Object.assign(state.actions, actions);
  Object.assign(el, {
    list: document.getElementById('tutorStages'), panel: document.getElementById('tutorPanel'),
    panelTitle: document.getElementById('tutorPanelTitle'), panelBody: document.getElementById('tutorPanelBody'),
    progress: document.getElementById('tutorProgressText'), bar: document.getElementById('tutorProgressBar'),
    audio: document.getElementById('tutorAudio'),
  });
  onLanguageChange(() => { renderList(); if (state.stage) openStage(state.stage); });
  renderList();
}

export const _tutorState = state; // for tests
