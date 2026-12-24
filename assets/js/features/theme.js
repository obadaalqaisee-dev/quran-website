// Dark-mode toggle (persisted under the original "theme" key).

import { refreshArt } from '../core/art.js';
import { KEYS, setString } from '../core/storage.js';

export function initTheme() {
  const button = document.getElementById('themeToggle');
  const icon = button.querySelector('.theme-icon');
  const root = document.documentElement;

  const render = () => {
    const dark = root.classList.contains('dark-mode');
    // SVG icon from the site's sprite: a sun in dark mode (switch to light), a moon in light mode.
    icon.querySelector('use')?.setAttribute('href', `assets/img/icons.svg#${dark ? 'sun' : 'moon'}`);
    icon.dataset.icon = dark ? 'sun' : 'moon';
    button.setAttribute('aria-pressed', String(dark));
  };

  button.addEventListener('click', () => {
    const dark = root.classList.toggle('dark-mode');
    setString(KEYS.theme, dark ? 'dark' : 'light');
    render();
    refreshArt();
  });
  render();
}
