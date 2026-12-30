// One button in the header for everything that is not the page's main action: language, light or dark, the assistant,
// settings, reminders, favourites. The controls themselves are the same elements as before (same ids and handlers).

import { $$ } from '../core/dom.js';
import { onRouteChange } from '../core/router.js';

export function initToolsMenu() {
  const button = document.getElementById('toolsButton');
  const menu = document.getElementById('toolsMenu');
  const set = (open, { focus = false } = {}) => {
    if (menu.hidden === !open) return;
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('select, button, a').focus({ preventScroll: true });
    else if (focus) button.focus();
  };
  button.addEventListener('click', () => set(menu.hidden));
  document.addEventListener('pointerdown', (event) => { if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) set(false); });
  menu.parentElement.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !menu.hidden) { event.stopPropagation(); set(false, { focus: true }); } });
  menu.parentElement.addEventListener('focusout', (event) => { if (event.relatedTarget && !menu.parentElement.contains(event.relatedTarget)) set(false); });
  for (const item of $$('a, [data-open]', menu)) item.addEventListener('click', () => set(false));
  onRouteChange(() => set(false));

  // The same idea in the player on a phone: reciter, repeat and the full player open from one button.
  const more = document.getElementById('gpMore');
  const bar = document.getElementById('miniPlayer');
  more.addEventListener('click', () => {
    const open = bar.classList.toggle('is-open');
    document.documentElement.classList.toggle('player-open', open);
    more.setAttribute('aria-expanded', String(open));
  });
}
