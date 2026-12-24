// One icon system: pictographs written in the interface strings (📖, 🔖, ⭐ …) are shown as the site's own SVG
// icons (assets/img/icons.svg) instead of each device's emoji font.
//
// The strings of the four languages keep their characters; this module decorates the text where it is shown. The
// original character stays in the DOM (hidden, class "emo-char"), so textContent, copy-to-assistant and code that
// compares labels are unchanged. The icon is hidden from screen readers, which read the words next to it.
//
// A MutationObserver covers text rendered later. Its callback is a microtask, so new text is decorated before it is
// painted. Quran text, form fields and visitors' own notes are never touched.

const MAP = {
  '📖': 'book', '📘': 'book', '📚': 'book', '📃': 'clipboard', '📜': 'clipboard', '📋': 'clipboard', '📝': 'note', '🕌': 'mosque', '🕋': 'kaaba',
  '📿': 'beads', '🔄': 'refresh', '🔁': 'repeat', '🌙': 'crescent', '🧭': 'compass', '🔖': 'bookmark', '🔎': 'search', '🔍': 'search',
  '🎧': 'headphones', '🎵': 'headphones', '☀': 'sun', '🎯': 'target', '🎓': 'cap', '⚙': 'gear', '⭐': 'star-fill', '🌟': 'star-fill', '☆': 'star',
  '🎙': 'mic', '📍': 'pin', '⏲': 'clock', '⏰': 'clock', '🕓': 'clock', '🕰': 'clock', '🔔': 'bell', '🏅': 'medal', '🎚': 'sliders', '💾': 'save',
  '⬇': 'down', '⬆': 'up', '📈': 'trend', '📊': 'chart', '🎉': 'star8', '🌿': 'leaf', '🌱': 'leaf', '🕊': 'leaf', '🌐': 'globe', '⏭': 'next', '⏸': 'pause',
  '⏹': 'stop', '💡': 'bulb', '👤': 'user', '👥': 'users', '🤝': 'users', '🧠': 'layers', '☰': 'menu', '🔊': 'volume', '🛏': 'bed', '💬': 'chat',
  '✔': 'check', '✓': 'check', '✅': 'check-circle', '✖': 'close', '❌': 'x-circle', '⚖': 'scale', '👁': 'eye', '🤲': 'hands', '⚠': 'warn', '🤍': 'heart',
  '💚': 'heart', '✉': 'mail', '⬜': 'square', '🔤': 'letters', '🔡': 'letters', '🎬': 'film', '🔗': 'link', '📅': 'calendar', '🏛': 'pillars', '💧': 'drop',
  '🧎': 'prostrate', '🌅': 'sunrise', '🌤': 'cloud-sun', '🌇': 'sunset', '☝': 'star8', '🧳': 'bag', '📲': 'phone',
};
const SVG = 'http://www.w3.org/2000/svg';
const PATTERN = new RegExp(`(${Object.keys(MAP).join('|')})\\uFE0F?`, 'u');
const SKIP = '.emo, .no-icons, script, style, textarea, input, select, option, svg, [contenteditable]';

/** Icon name for a pictograph (with or without its emoji variation selector), or null. */
export const iconFor = (char) => MAP[String(char).replace('\uFE0F', '')] ?? null;

/** Text without its pictographs: for attributes, where an icon cannot be drawn (placeholder, aria-label, title). */
export const plainLabel = (text) => {
  const out = String(text).replace(new RegExp(PATTERN, 'gu'), '').replace(/\s{2,}/g, ' ').trim();
  return out || String(text);
};

/** An <svg> of the site's icon set. */
export function icon(name, className = 'ico') {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `assets/img/icons.svg#${name}`);
  svg.append(use);
  return svg;
}

function decorateText(node) {
  if (!PATTERN.test(node.data) || !node.parentElement || node.parentElement.closest(SKIP)) return;
  let rest = node;
  for (let m = PATTERN.exec(rest.data); m; m = PATTERN.exec(rest.data)) {
    const hit = m.index ? rest.splitText(m.index) : rest;
    const after = hit.splitText(m[0].length);
    const wrap = document.createElement('span');
    wrap.className = 'emo';
    wrap.setAttribute('aria-hidden', 'true');
    const char = document.createElement('span');
    char.className = 'emo-char';
    char.textContent = m[0];
    wrap.append(icon(MAP[m[1]]), char);
    hit.replaceWith(wrap);
    rest = after;
  }
}

/** Decorate every text node inside root. */
export function decorate(root) {
  if (root.nodeType === Node.TEXT_NODE) { decorateText(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE || !PATTERN.test(root.textContent)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (PATTERN.test(walker.currentNode.data)) nodes.push(walker.currentNode);
  nodes.forEach(decorateText);
}

export function initIcons(root = document.body) {
  decorate(root);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') decorateText(r.target);
      else for (const n of r.addedNodes) if (n.isConnected) decorate(n);
    }
  }).observe(root, { childList: true, characterData: true, subtree: true });
}
