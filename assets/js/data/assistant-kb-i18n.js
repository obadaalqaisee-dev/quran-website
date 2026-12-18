// Fills in the Spanish and French questions and answers of the assistant's knowledge bases from
// assistant-kb-es.js and assistant-kb-fr.js. Texts that already exist are kept; nothing else changes.
// Imported once (for its effect) by the assistant, before its index is built.

import { SITE_KB } from './assistant-kb.js';
import { KB_ES } from './assistant-kb-es.js';
import { KB_FR } from './assistant-kb-fr.js';
import { ISLAMIC_KB } from './islamic-kb.js';

export const KB_TRANSLATIONS = { es: KB_ES, fr: KB_FR };

for (const entry of [...SITE_KB, ...ISLAMIC_KB]) {
  for (const [lang, table] of Object.entries(KB_TRANSLATIONS)) {
    const [q, a] = table[entry.id] || [];
    if (q && !entry.q[lang]) entry.q[lang] = q;
    if (a && !entry.a[lang]) entry.a[lang] = a;
  }
}

export { SITE_KB, ISLAMIC_KB };

// Spanish and French keywords for entries whose questions are close to a neighbour's.
const EXTRA_KEYS = {
  'pt-offline': ['no aparecen los horarios', 'horarios no aparecen', 'ne s affichent pas', 'horaires ne s affichent'],
  'fv-remove': ['quitar de favoritos', 'quito una sura', 'retirer des favoris', 'supprimer des favoris'],
  'tr-arabic-search': ['no encuentra nada', 'busqueda no encuentra', 'ne trouve rien', 'recherche ne trouve'],
  'is-compulsion': ['obliga a alguien', 'obligar a hacerse', 'obliger a devenir', 'oblige t on', 'contrainte en religion', 'coaccion en la religion'],
  'nm-after': ['acabo de hacerme musulman', 'que hago ahora', 'viens de devenir musulman', 'que faire maintenant', 'nuevo musulman', 'nouveau musulman'],
  'pt-countdown': ['cuanto falta', 'combien de temps avant', 'compte a rebours', 'cuenta atras'],
  'voice-how': ['recitacion por voz', 'recitation vocale', 'reconocimiento de voz', 'reconnaissance vocale'],
  'is-worship-muhammad': ['adoran a muhammad', 'adorent ils muhammad', 'adorer muhammad'],
};
for (const entry of [...SITE_KB, ...ISLAMIC_KB]) if (EXTRA_KEYS[entry.id]) entry.k = [...entry.k, ...EXTRA_KEYS[entry.id]];
