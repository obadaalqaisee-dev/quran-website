// Ayah sharing cards: a PNG made in the browser from the ayah open in the reader's details panel.
//
// Text integrity: the Quran text is the exact string the reader displays for that ayah (the verified Uthmani text
// from the dataset/API, with only the leading Basmala of ayah 1 removed as the reader does). It is drawn as one
// string per line break chosen by measuring whole words — characters are never removed, reordered or reshaped by
// this code (the browser's text engine shapes Arabic). The translation, when included, is drawn smaller, in another
// font and labelled with its edition, so it is never mistaken for the Quran. No tafsir or other claim is added.
// Nothing is uploaded: the image is downloaded or handed to the system share sheet (Web Share API) when available.

import { h } from '../core/dom.js';
import { onLanguageChange, t } from '../core/i18n.js';
import { getSurahMeta } from '../core/quran.js';
import { fixSurahName } from '../core/arabic.js';
import { toast } from '../core/toast.js';

export const THEMES = Object.freeze({
  emerald: { bg: ['#0b3b30', '#0f5c4a'], text: '#fffdf7', accent: '#e6c98a', sub: '#d9e8e1' },
  ivory: { bg: ['#fbf7ee', '#efe6d2'], text: '#14201b', accent: '#7a5a1e', sub: '#4f5a54' },
  night: { bg: ['#0d1513', '#182723'], text: '#f3eee0', accent: '#d4b46a', sub: '#a9b5ae' },
  sand: { bg: ['#efe2c6', '#e2cfa6'], text: '#2a2217', accent: '#6b4d17', sub: '#4d4232' },
});
export const SIZES = Object.freeze({ square: [1080, 1080], story: [1080, 1920], wide: [1200, 675] });

let source = null; // { surah, ayah, text, translation, translationLabel }
const el = {};

/** Words → lines that fit `maxWidth` (whole words only; the joined lines equal the original text). */
export function wrapWords(text, maxWidth, measure) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function draw(canvas, opts) {
  const [w, h0] = SIZES[opts.size] || SIZES.square;
  canvas.width = w; canvas.height = h0;
  const ctx = canvas.getContext('2d');
  const theme = THEMES[opts.theme] || THEMES.emerald;
  const grad = ctx.createLinearGradient(0, 0, w, h0);
  grad.addColorStop(0, theme.bg[0]); grad.addColorStop(1, theme.bg[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h0);
  // Frame: a thin double border, the only decoration (never over the text).
  ctx.strokeStyle = theme.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h0 - 72);
  ctx.lineWidth = 1; ctx.strokeRect(48, 48, w - 96, h0 - 96);
  ctx.globalAlpha = 1;

  const pad = 110;
  const maxW = w - pad * 2;
  const quranFont = opts.font === 'bold' ? '700' : '400';
  let size = Math.round(w / 15);
  const x = opts.align === 'center' ? w / 2 : w - pad; // RTL: "start" alignment is the right edge
  ctx.direction = 'rtl';
  ctx.textAlign = opts.align === 'center' ? 'center' : 'right';
  ctx.textBaseline = 'middle';
  const measure = (s) => ctx.measureText(s).width;
  let lines;
  const translation = opts.translation && source.translation ? source.translation : '';
  const transSize = Math.round(w / 34);
  const footer = 120;
  for (;;) { // shrink until the text fits
    ctx.font = `${quranFont} ${size}px Amiri, "Traditional Arabic", serif`;
    lines = wrapWords(source.text, maxW, measure);
    let total = lines.length * size * 1.9;
    if (translation) {
      ctx.font = `400 ${transSize}px Cairo, system-ui, sans-serif`;
      total += 40 + wrapWords(translation, maxW, measure).length * transSize * 1.6;
    }
    if (total <= h0 - pad * 2 - footer || size <= 28) break;
    size -= 4;
  }
  ctx.font = `${quranFont} ${size}px Amiri, "Traditional Arabic", serif`;
  ctx.fillStyle = theme.text;
  let transLines = [];
  if (translation) { ctx.font = `400 ${transSize}px Cairo, system-ui, sans-serif`; transLines = wrapWords(translation, maxW, measure); }
  const blockH = lines.length * size * 1.9 + (translation ? 40 + transLines.length * transSize * 1.6 : 0);
  let y = (h0 - footer - blockH) / 2 + size;
  ctx.font = `${quranFont} ${size}px Amiri, "Traditional Arabic", serif`;
  for (const line of lines) { ctx.fillText(line, x, y); y += size * 1.9; }
  if (translation) {
    y += 10;
    ctx.direction = 'ltr';
    ctx.textAlign = opts.align === 'center' ? 'center' : 'left';
    ctx.font = `400 ${transSize}px Cairo, system-ui, sans-serif`;
    ctx.fillStyle = theme.sub;
    const tx = opts.align === 'center' ? w / 2 : pad;
    for (const line of transLines) { ctx.fillText(line, tx, y); y += transSize * 1.6; }
  }
  // Reference line: surah name and ayah number, plus the translation's edition when shown.
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = theme.accent;
  const meta = getSurahMeta(source.surah);
  if (opts.reference) {
    ctx.font = `700 ${Math.round(w / 30)}px Amiri, serif`;
    ctx.fillText(`﴿ ${fixSurahName(meta.nameAr)} · ${source.ayah} ﴾`, w / 2, h0 - footer + 10);
  }
  if (translation && source.translationLabel) {
    ctx.direction = 'ltr'; ctx.font = `400 ${Math.round(w / 52)}px Cairo, sans-serif`; ctx.fillStyle = theme.sub;
    ctx.fillText(`${t('card_translation_note')} ${source.translationLabel.replace(/:$/, '')}`, w / 2, h0 - footer + 56);
  }
}

function options() {
  return {
    theme: el.theme.value, size: el.size.value, align: el.align.value, font: el.font.value,
    translation: el.translation.checked, reference: el.reference.checked,
  };
}

async function render() {
  if (!source) return;
  try { await document.fonts?.load(`${options().font === 'bold' ? 700 : 400} 40px Amiri`, source.text); } catch { /* use what is loaded */ }
  draw(el.canvas, options());
  el.canvas.setAttribute('aria-label', `${t('card_preview')}: ${source.text}`);
}

const fileName = () => `quran-${source.surah}-${source.ayah}.png`;
const blob = () => new Promise((resolve) => el.canvas.toBlob(resolve, 'image/png'));

async function download() {
  const b = await blob();
  if (!b) { toast(t('card_failed')); return; }
  const url = URL.createObjectURL(b);
  const a = h('a', { href: url, download: fileName() });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function share() {
  const b = await blob();
  const file = b && typeof File === 'function' ? new File([b], fileName(), { type: 'image/png' }) : null;
  if (file && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: t('card_title') }); } catch { /* cancelled */ }
    return;
  }
  toast(t('card_share_unsupported'));
  download();
}

/** Open the card editor for an ayah (called by the reader's details panel). */
export function openAyahCard(data) {
  if (!data?.text) return;
  source = data;
  el.dialog.showModal?.();
  if (!el.dialog.open) el.dialog.setAttribute('open', '');
  el.translation.disabled = !data.translation;
  render();
}

export function initAyahCard() {
  el.dialog = document.getElementById('ayahCardModal');
  if (!el.dialog) return;
  Object.assign(el, {
    canvas: document.getElementById('cardCanvas'), theme: document.getElementById('cardTheme'), size: document.getElementById('cardSize'),
    align: document.getElementById('cardAlign'), font: document.getElementById('cardFont'), translation: document.getElementById('cardTranslation'),
    reference: document.getElementById('cardReference'),
  });
  for (const input of [el.theme, el.size, el.align, el.font, el.translation, el.reference]) input.addEventListener('change', render);
  document.getElementById('cardDownload').addEventListener('click', download);
  document.getElementById('cardShare').addEventListener('click', share);
  onLanguageChange(() => { if (el.dialog.open) render(); });
}

export const _cardState = { get source() { return source; } }; // for tests
