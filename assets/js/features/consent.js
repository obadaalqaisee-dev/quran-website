// Visit statistics (Google Analytics, assets/js/analytics.js) on the privacy page ("#/privacy"): whether they run, and
// the visitor's choice to turn them off or on. They run by default; a browser that sends the Global Privacy Control
// signal is taken as a no unless the visitor turns them on.

import { onLanguageChange, t } from '../core/i18n.js';
import { getString, setString } from '../core/storage.js';
import { toast } from '../core/toast.js';

/** Not among KEYS (core/storage.js): the choice belongs to this browser and is never part of a backup file. */
const KEY = 'analyticsConsent';
const el = {};
let on = true;

function render() {
  el.state.textContent = t(on ? 'pv_state_yes' : 'pv_state_no');
  el.yes.hidden = on;
  el.no.hidden = !on;
}

function choose(value) {
  on = value === 'yes';
  setString(KEY, value);
  render();
  document.dispatchEvent(new CustomEvent('analyticsconsent', { detail: value }));
  toast(t(on ? 'pv_state_yes' : 'pv_state_no'));
}

export function initConsent() {
  for (const [name, id] of Object.entries({ state: 'privacyState', yes: 'privacyYes', no: 'privacyNo' })) el[name] = document.getElementById(id);
  const saved = getString(KEY);
  on = saved === 'yes' || (saved !== 'no' && !navigator.globalPrivacyControl);
  el.yes.addEventListener('click', () => { choose('yes'); el.no.focus(); });
  el.no.addEventListener('click', () => { choose('no'); el.yes.focus(); });
  onLanguageChange(render);
  render();
}
