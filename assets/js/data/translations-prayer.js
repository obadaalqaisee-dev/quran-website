// Interface strings for regional prayer times: the place the times are for, the calculation method
// (aladhan.com method ids, see core/prayer-regions.js) and the Asr school, in the four site languages.
// Also the footer's copyright line. Merged into translations.js without overwriting existing keys. Plain text only.

const METHOD_NAMES = {
  ar: {
    0: 'الشيعة الإثنا عشرية (معهد ليفا، قم)', 1: 'جامعة العلوم الإسلامية، كراتشي', 2: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    3: 'رابطة العالم الإسلامي', 4: 'أم القرى، مكة المكرمة', 5: 'الهيئة المصرية العامة للمساحة', 7: 'معهد الجيوفيزياء، جامعة طهران',
    8: 'منطقة الخليج', 9: 'الكويت', 10: 'قطر', 11: 'مجلس سنغافورة الإسلامي (MUIS)', 12: 'اتحاد المنظمات الإسلامية في فرنسا',
    13: 'رئاسة الشؤون الدينية التركية (ديانت)', 14: 'الإدارة الدينية لمسلمي روسيا', 15: 'لجنة رؤية الهلال العالمية',
    16: 'دبي', 17: 'إدارة التنمية الإسلامية الماليزية (جاكيم)', 18: 'تونس', 19: 'الجزائر', 20: 'وزارة الشؤون الدينية الإندونيسية',
    21: 'المغرب', 22: 'الجالية الإسلامية في لشبونة', 23: 'وزارة الأوقاف والشؤون والمقدسات الإسلامية، الأردن',
  },
  en: {
    0: 'Shia Ithna-Ashari (Leva Institute, Qum)', 1: 'University of Islamic Sciences, Karachi', 2: 'Islamic Society of North America (ISNA)',
    3: 'Muslim World League', 4: 'Umm al-Qura, Makkah', 5: 'Egyptian General Authority of Survey', 7: 'Institute of Geophysics, University of Tehran',
    8: 'Gulf Region', 9: 'Kuwait', 10: 'Qatar', 11: 'Majlis Ugama Islam Singapura (MUIS)', 12: 'Union of Islamic Organisations of France',
    13: 'Diyanet İşleri Başkanlığı, Turkey', 14: 'Spiritual Administration of Muslims of Russia', 15: 'Moonsighting Committee Worldwide',
    16: 'Dubai', 17: 'JAKIM, Malaysia', 18: 'Tunisia', 19: 'Algeria', 20: 'KEMENAG, Indonesia',
    21: 'Morocco', 22: 'Comunidade Islâmica de Lisboa', 23: 'Ministry of Awqaf and Islamic Affairs, Jordan',
  },
  es: {
    0: 'Chiíta duodecimano (Instituto Leva, Qom)', 1: 'Universidad de Ciencias Islámicas, Karachi', 2: 'Sociedad Islámica de Norteamérica (ISNA)',
    3: 'Liga del Mundo Islámico', 4: 'Umm al-Qura, La Meca', 5: 'Autoridad General Egipcia de Topografía', 7: 'Instituto de Geofísica, Universidad de Teherán',
    8: 'Región del Golfo', 9: 'Kuwait', 10: 'Catar', 11: 'Consejo Islámico de Singapur (MUIS)', 12: 'Unión de Organizaciones Islámicas de Francia',
    13: 'Diyanet (Presidencia de Asuntos Religiosos), Turquía', 14: 'Administración Espiritual de los Musulmanes de Rusia', 15: 'Comité Mundial de Avistamiento Lunar',
    16: 'Dubái', 17: 'JAKIM, Malasia', 18: 'Túnez', 19: 'Argelia', 20: 'KEMENAG, Indonesia',
    21: 'Marruecos', 22: 'Comunidad Islámica de Lisboa', 23: 'Ministerio de Awqaf y Asuntos Islámicos, Jordania',
  },
  fr: {
    0: 'Chiite duodécimain (Institut Leva, Qom)', 1: 'Université des sciences islamiques, Karachi', 2: 'Société islamique d’Amérique du Nord (ISNA)',
    3: 'Ligue islamique mondiale', 4: 'Umm al-Qura, La Mecque', 5: 'Autorité générale égyptienne d’arpentage', 7: 'Institut de géophysique, Université de Téhéran',
    8: 'Région du Golfe', 9: 'Koweït', 10: 'Qatar', 11: 'Conseil islamique de Singapour (MUIS)', 12: 'Union des organisations islamiques de France',
    13: 'Diyanet (Présidence des affaires religieuses), Turquie', 14: 'Administration spirituelle des musulmans de Russie', 15: 'Comité mondial d’observation du croissant',
    16: 'Dubaï', 17: 'JAKIM, Malaisie', 18: 'Tunisie', 19: 'Algérie', 20: 'KEMENAG, Indonésie',
    21: 'Maroc', 22: 'Communauté islamique de Lisbonne', 23: 'Ministère des Awqaf et des Affaires islamiques, Jordanie',
  },
};

const STRINGS = {
  ar: {
    ayah_search_partial: 'لم تُوجد العبارة كما كُتبت؛ هذه أقرب الآيات التي تحتوي معظم كلماتها.',
    footer_rights: '© 2026 جميع الحقوق محفوظة',
    prayer_loc_zone: 'توقيت {city}، {country} (حسب المنطقة الزمنية لجهازك) 🕰️',
    prayer_method_info: 'طريقة الحساب: {method} · العصر: {asr}',
    asr_standard: 'الجمهور (الشافعي والمالكي والحنبلي)', asr_hanafi: 'الحنفي',
    prayer_method_note_v2: 'تُحسب المواقيت عبر خدمة aladhan.com لموقعك إن سمحت بتحديده، وإلا فلأقرب مدينة لمنطقتك الزمنية، بالطريقة المعتمدة في بلدك. يمكنك اختيار طريقة الحساب ومذهب العصر من الإعدادات.',
    settings_prayer: '🕌 مواقيت الصلاة', settings_prayer_method: 'طريقة حساب المواقيت', settings_asr: 'وقت العصر حسب مذهب',
    settings_auto_region: 'تلقائي حسب بلدي (مستحسن)',
    settings_prayer_note: 'الاختيار التلقائي يعتمد الجهة الرسمية في بلدك، مثل أم القرى في السعودية ووزارة الأوقاف في الأردن وفلسطين والهيئة المصرية في مصر.',
  },
  en: {
    ayah_search_partial: 'The exact phrase was not found; these are the closest ayahs containing most of its words.',
    footer_rights: '© 2026 All rights reserved',
    prayer_loc_zone: '{city}, {country} times (from your device’s time zone) 🕰️',
    prayer_method_info: 'Calculation method: {method} · Asr: {asr}',
    asr_standard: 'Standard (Shafiʿi, Maliki, Hanbali)', asr_hanafi: 'Hanafi',
    prayer_method_note_v2: 'Times are calculated by aladhan.com for your location if you allow it, otherwise for the nearest city of your time zone, with the method used in your country. You can choose the calculation method and the Asr school in the settings.',
    settings_prayer: '🕌 Prayer times', settings_prayer_method: 'Calculation method', settings_asr: 'Asr time (school)',
    settings_auto_region: 'Automatic, by my country (recommended)',
    settings_prayer_note: 'The automatic choice follows your country’s official authority, such as Umm al-Qura in Saudi Arabia, the Ministry of Awqaf in Jordan and Palestine, or the Egyptian authority in Egypt.',
  },
  es: {
    ayah_search_partial: 'No se encontró la frase exacta; estas son las aleyas más cercanas que contienen la mayoría de sus palabras.',
    footer_rights: '© 2026 Todos los derechos reservados',
    prayer_loc_zone: 'Horarios de {city}, {country} (según la zona horaria de tu dispositivo) 🕰️',
    prayer_method_info: 'Método de cálculo: {method} · Asr: {asr}',
    asr_standard: 'Mayoritario (shafií, malikí, hanbalí)', asr_hanafi: 'Hanafí',
    prayer_method_note_v2: 'Los horarios se calculan con aladhan.com para tu ubicación si lo permites; si no, para la ciudad más cercana de tu zona horaria, con el método usado en tu país. Puedes elegir el método de cálculo y la escuela del Asr en los ajustes.',
    settings_prayer: '🕌 Horarios de oración', settings_prayer_method: 'Método de cálculo', settings_asr: 'Hora del Asr (escuela)',
    settings_auto_region: 'Automático, según mi país (recomendado)',
    settings_prayer_note: 'La opción automática sigue a la autoridad oficial de tu país, como Umm al-Qura en Arabia Saudí, el Ministerio de Awqaf en Jordania y Palestina o la autoridad egipcia en Egipto.',
  },
  fr: {
    ayah_search_partial: 'La phrase exacte est introuvable ; voici les versets les plus proches contenant la plupart de ses mots.',
    footer_rights: '© 2026 Tous droits réservés',
    prayer_loc_zone: 'Horaires de {city}, {country} (selon le fuseau horaire de votre appareil) 🕰️',
    prayer_method_info: 'Méthode de calcul : {method} · Asr : {asr}',
    asr_standard: 'Majoritaire (chaféite, malékite, hanbalite)', asr_hanafi: 'Hanafite',
    prayer_method_note_v2: 'Les horaires sont calculés par aladhan.com pour votre position si vous l’autorisez, sinon pour la ville la plus proche de votre fuseau horaire, avec la méthode utilisée dans votre pays. Vous pouvez choisir la méthode de calcul et l’école de l’Asr dans les paramètres.',
    settings_prayer: '🕌 Horaires de prière', settings_prayer_method: 'Méthode de calcul', settings_asr: 'Heure de l’Asr (école)',
    settings_auto_region: 'Automatique, selon mon pays (recommandé)',
    settings_prayer_note: 'Le choix automatique suit l’autorité officielle de votre pays, comme Umm al-Qura en Arabie saoudite, le ministère des Awqaf en Jordanie et en Palestine ou l’autorité égyptienne en Égypte.',
  },
};

export const PRAYER_STRINGS = Object.fromEntries(Object.entries(STRINGS).map(([lang, strings]) => [
  lang,
  { ...strings, ...Object.fromEntries(Object.entries(METHOD_NAMES[lang]).map(([id, name]) => [`pm_${id}`, name])) },
]));
