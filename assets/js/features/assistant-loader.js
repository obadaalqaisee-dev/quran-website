// Starts the site assistant when it is first opened: its knowledge bases are large, and most visits never use them.
// The service worker keeps the files, so it also opens offline.

import { h } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { onDialogOpen, openDialog } from '../core/modal.js';

let handlers = {};
let loading = null;

/** The assistant's module, started once; a failed download is tried again the next time. */
function load() {
  loading ??= import('./assistant.js').then((m) => { m.initAssistant(handlers); m.showIntro(); return m; });
  loading.catch(() => { loading = null; });
  return loading;
}

async function open() {
  const log = document.getElementById('assistantLog');
  if (!log.children.length) log.append(h('div', { class: 'loading', text: t('reading_loading') }));
  try { return await load(); } catch {
    log.replaceChildren(h('div', { class: 'error-state' }, h('p', { text: t('details_error') }),
      h('button', { class: 'btn btn-soft btn-small', type: 'button', text: t('btn_retry'), on: { click: open } })));
    return null;
  }
}

export function initAssistant(options) {
  handlers = options;
  const form = document.getElementById('assistantForm');
  if (!form) return;
  onDialogOpen('assistantModal', open);
  // A question sent before the module is ready waits for it.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = document.getElementById('assistantInput');
    const q = input.value;
    input.value = '';
    (await open())?.answer(q);
    input.focus();
  });
}

/** Ask a question from elsewhere in the site (e.g. a Quran Journey step): open the assistant and answer it. */
export async function askAssistant(question) {
  openDialog('assistantModal');
  (await open())?.answer(question);
}
