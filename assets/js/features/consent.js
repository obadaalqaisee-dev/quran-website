// The visitor's answer about visit statistics (Google Analytics, assets/js/analytics.js): a small notice on the first
// visit, and the same choice on the privacy page ("#/privacy") at any time. Until the answer is yes, nothing is loaded.
// A browser that sends the Global Privacy Control signal is taken as a no, without asking.

import { onLanguageChange, t } from '../core/i18n.js';
import { getString, setString } from '../core/storage.js';
import { toast } from '../core/toast.js';

/** Not among KEYS (core/storage.js): the answer belongs to this browser and is never part of a backup file. */
const KEY = 'analyticsConsent';
const el = {};
let answer = null; // 'yes' | 'no' | null (not asked yet)

function render() {
  el.banner.hidden = answer !== null || !!navigator.globalPrivacyControl;
  document.body.classList.toggle('has-consent', !el.banner.hidden);
  el.state.textContent = t(answer === 'yes' ? 'pv_state_yes' : 'pv_state_no');
  el.pageYes.hidden = answer === 'yes';
  el.pageNo.hidden = answer !== 'yes';
}

function choose(value, { announce = false } = {}) {
  answer = value;
  setString(KEY, value);
  render();
  document.dispatchEvent(new CustomEvent('analyticsconsent', { detail: value }));
  if (announce) toast(t(value === 'yes' ? 'pv_state_yes' : 'pv_state_no'));
}

export function initConsent() {
  for (const [name, id] of Object.entries({ banner: 'consentBanner', yes: 'consentYes', no: 'consentNo', state: 'privacyState', pageYes: 'privacyYes', pageNo: 'privacyNo' })) el[name] = document.getElementById(id);
  const saved = getString(KEY);
  answer = saved === 'yes' || saved === 'no' ? saved : null;
  el.yes.addEventListener('click', () => choose('yes'));
  el.no.addEventListener('click', () => choose('no'));
  el.pageYes.addEventListener('click', () => { choose('yes', { announce: true }); el.pageNo.focus(); });
  el.pageNo.addEventListener('click', () => { choose('no', { announce: true }); el.pageYes.focus(); });
  // The notice sits on top of the player bar, whose height depends on the screen.
  const bar = document.getElementById('miniPlayer');
  new ResizeObserver(() => document.documentElement.style.setProperty('--player-height', `${bar.offsetHeight}px`)).observe(bar);
  onLanguageChange(render);
  render();
}
