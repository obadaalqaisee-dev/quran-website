// Educational illustrations (assets/img/prayer, assets/img/wudu) hold a light and a dark drawing in one file:
// "x.svg" is the light one, "x.svg#dark" the dark one. An <img> cannot see the page's theme, so the fragment
// follows it: artImage() creates the image and refreshArt() is called when the theme changes.

import { h } from './dom.js';

const isDark = () => document.documentElement.classList.contains('dark-mode');
const themed = (path) => (isDark() ? `${path}#dark` : path);

export function setArt(img, path) {
  img.dataset.art = path;
  img.src = themed(path);
}

export function artImage(path, props = {}) {
  const img = h('img', { width: 320, height: 240, decoding: 'async', loading: 'lazy', ...props });
  setArt(img, path);
  return img;
}

export function refreshArt(root = document) {
  for (const img of root.querySelectorAll('img[data-art]')) img.src = themed(img.dataset.art);
}
