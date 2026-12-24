// Scholars and learning resources shown in «تعلم الصلاة الصحيحة».
//
// Honesty rules (docs/evolution_audit.md §4):
//   status 'existing' — the link was already published on this site before this change; kept unchanged.
//   status 'official' — the scholar's foundation, official website (home page) or own YouTube channel (video confirmed by oEmbed).
//   status 'search'   — a SEARCH on a public platform, built from the lesson title. It is labelled as a
//                       search, because no specific video/page could be verified while writing this.
// No statement is quoted from a scholar here, and nothing implies that a scholar endorses this site.
// A link that has not been checked from a live browser is marked `checked: false`; the link checker
// (backend/scripts/check_links.py) re-verifies them wherever the network allows it.

const yt = (query) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const SCHOLARS = [
  {
    id: 'uthaymeen',
    name: { ar: 'الشيخ محمد بن صالح العثيمين', en: 'Sheikh Muhammad ibn Salih al-Uthaymeen', es: 'Sheij Muhammad ibn Salih al-Uthaymin', fr: 'Cheikh Muhammad ibn Salih al-Uthaymin' },
    years: '1347–1421',
    bio: {
      ar: 'من كبار علماء المملكة العربية السعودية، وعضو هيئة كبار العلماء. درّس في عنيزة وفي جامعة الإمام محمد بن سعود الإسلامية. من أشهر مؤلفاته في الفقه «الشرح الممتع على زاد المستقنع»، الذي يعتمد عليه هذا المنهج في تقسيم أحكام الصلاة.',
      en: 'A leading Saudi scholar and member of the Council of Senior Scholars, who taught in Unaizah and at Imam Muhammad ibn Saud Islamic University. His best-known fiqh work, “al-Sharh al-Mumti‘ ‘ala Zad al-Mustaqni‘”, is the basis of this course’s classification of the rulings of prayer.',
      es: 'Uno de los grandes sabios saudíes y miembro del Consejo de Sabios Superiores; enseñó en Unaiza y en la Universidad Islámica Imam Muhammad ibn Saud. Su obra de fiqh más conocida, «ash-Sharh al-Mumti‘ ‘ala Zad al-Mustaqni‘», es la base de la clasificación de este curso.',
      fr: 'L’un des grands savants saoudiens, membre du Conseil des grands savants ; il enseigna à Unayza et à l’Université islamique Imam Muhammad ibn Saoud. Son ouvrage de fiqh le plus connu, « ach-Charh al-Moumti‘ ‘ala Zad al-Moustaqni‘ », est la base du classement de ce cours.',
    },
    resources: [
      { id: 'uth-site', kind: 'site', status: 'official', checked: false, url: 'https://binothaimeen.net/', title: { ar: 'الموقع الرسمي لمؤسسة الشيخ محمد بن صالح العثيمين الخيرية', en: 'Official website of the Sheikh Muhammad ibn Salih al-Uthaymeen Charitable Foundation', es: 'Sitio oficial de la Fundación benéfica del sheij Muhammad ibn Salih al-Uthaymin', fr: 'Site officiel de la Fondation caritative de Cheikh Muhammad ibn Salih al-Uthaymin' }, topic: 'all' },
      { id: 'uth-sifah', kind: 'video', status: 'search', checked: false, url: yt('ابن عثيمين صفة الصلاة'), title: { ar: 'دروس «صفة الصلاة» للشيخ — بحث في يوتيوب', en: '“Description of the prayer” lessons — YouTube search', es: 'Lecciones «Descripción de la oración»: búsqueda en YouTube', fr: 'Leçons « Description de la prière » : recherche YouTube' }, topic: 'steps' },
      { id: 'uth-sahw', kind: 'video', status: 'search', checked: false, url: yt('ابن عثيمين سجود السهو'), title: { ar: 'شرح أحكام سجود السهو — بحث في يوتيوب', en: 'Prostration of forgetfulness — YouTube search', es: 'La postración del olvido: búsqueda en YouTube', fr: 'La prosternation de l’oubli : recherche YouTube' }, topic: 'sahw' },
      { id: 'uth-mumti', kind: 'book', status: 'search', checked: false, url: yt('الشرح الممتع كتاب الصلاة ابن عثيمين'), title: { ar: '«الشرح الممتع» — كتاب الصلاة (دروس صوتية) — بحث', en: '“al-Sharh al-Mumti‘”, Book of Prayer (audio lessons) — search', es: '«ash-Sharh al-Mumti‘», Libro de la oración (audio): búsqueda', fr: '« ach-Charh al-Moumti‘ », Livre de la prière (audio) : recherche' }, topic: 'pillars' },
    ],
  },
  {
    id: 'khamees',
    name: { ar: 'الشيخ عثمان الخميس', en: 'Sheikh Othman Al-Khamees', es: 'Sheij Uthman al-Jamis', fr: 'Cheikh Othman al-Khamees' },
    years: '',
    bio: {
      ar: 'داعية وعالم كويتي معاصر، له دروس كثيرة منشورة في العقيدة والفقه والحديث. والفيديوهات أدناه من قناته الرسمية.',
      en: 'A contemporary Kuwaiti scholar and preacher with many published lessons in creed, fiqh and hadith. The videos below are from his official channel.',
      es: 'Sabio y predicador kuwaití contemporáneo, con muchas lecciones publicadas de credo, fiqh y hadiz. Los vídeos de abajo son de su canal oficial.',
      fr: 'Savant et prédicateur koweïtien contemporain, avec de nombreuses leçons publiées de credo, de fiqh et de hadith. Les vidéos ci-dessous viennent de sa chaîne officielle.',
    },
    resources: [
// Replaces W-jX2kY0vR8, which YouTube no longer has (404 on 2026-12-24). Both are on the sheikh's own channel (@othmanalkamees), confirmed by oEmbed.
      { id: 'kham-video', kind: 'video', status: 'official', checked: true, url: 'https://www.youtube.com/watch?v=SKQ4wPM_nOA', title: { ar: 'تطبيق عملي لصلاة أربع ركعات (القناة الرسمية للشيخ)', en: 'A four-rak‘ah prayer demonstrated (the sheikh’s official channel, Arabic)', es: 'Demostración de una oración de cuatro rak‘as (canal oficial del sheij, en árabe)', fr: 'Démonstration d’une prière de quatre rak‘as (chaîne officielle du cheikh, en arabe)' }, topic: 'steps' },
      { id: 'kham-wudu', kind: 'video', status: 'official', checked: true, url: 'https://www.youtube.com/watch?v=zWzAG0NWgBg', title: { ar: 'صفة وضوء النبي ﷺ (القناة الرسمية للشيخ)', en: 'How the Prophet ﷺ made wudu (the sheikh’s official channel, Arabic)', es: 'Cómo hacía el wudu el Profeta ﷺ (canal oficial del sheij, en árabe)', fr: 'Les ablutions du Prophète ﷺ (chaîne officielle du cheikh, en arabe)' }, topic: 'wudu' },
      { id: 'kham-search', kind: 'video', status: 'search', checked: false, url: yt('عثمان الخميس صفة صلاة النبي'), title: { ar: 'دروس الشيخ في صفة الصلاة — بحث في يوتيوب', en: 'The sheikh’s lessons on the prayer — YouTube search', es: 'Lecciones del sheij sobre la oración: búsqueda en YouTube', fr: 'Leçons du cheikh sur la prière : recherche YouTube' }, topic: 'steps' },
    ],
  },
  {
    id: 'binbaz',
    name: { ar: 'الشيخ عبد العزيز بن باز', en: 'Sheikh Abdulaziz ibn Baz', es: 'Sheij Abdulaziz ibn Baz', fr: 'Cheikh Abdelaziz ibn Baz' },
    years: '1330–1420',
    bio: {
      ar: 'مفتي عام المملكة العربية السعودية سابقًا ورئيس هيئة كبار العلماء. له رسالة مشهورة في «كيفية صلاة النبي ﷺ».',
      en: 'Former Grand Mufti of Saudi Arabia and head of the Council of Senior Scholars, author of a well-known treatise on “How the Prophet ﷺ prayed”.',
      es: 'Antiguo gran muftí de Arabia Saudí y presidente del Consejo de Sabios Superiores, autor de un conocido tratado sobre «Cómo rezaba el Profeta ﷺ».',
      fr: 'Ancien grand mufti d’Arabie saoudite et président du Conseil des grands savants, auteur d’un traité connu sur « La manière de prier du Prophète ﷺ ».',
    },
    resources: [
      { id: 'baz-site', kind: 'site', status: 'official', checked: false, url: 'https://binbaz.org.sa/', title: { ar: 'الموقع الرسمي لسماحة الشيخ ابن باز', en: 'Official website of Sheikh Ibn Baz', es: 'Sitio oficial del sheij Ibn Baz', fr: 'Site officiel de Cheikh Ibn Baz' }, topic: 'all' },
      { id: 'baz-kayfiyya', kind: 'book', status: 'search', checked: false, url: yt('ابن باز كيفية صلاة النبي'), title: { ar: 'رسالة «كيفية صلاة النبي ﷺ» — بحث', en: '“How the Prophet ﷺ prayed” — search', es: '«Cómo rezaba el Profeta ﷺ»: búsqueda', fr: '« La manière de prier du Prophète ﷺ » : recherche' }, topic: 'steps' },
    ],
  },
];

/** Tools to verify a hadith and its grading (search pages of established hadith encyclopaedias). */
export const VERIFY_TOOLS = [
  { id: 'dorar', status: 'search', url: 'https://dorar.net/hadith', title: { ar: 'الموسوعة الحديثية — الدرر السنية', en: 'Hadith encyclopaedia — Dorar.net', es: 'Enciclopedia de hadices — Dorar.net', fr: 'Encyclopédie du hadith — Dorar.net' } },
  { id: 'sunnah', status: 'search', url: 'https://sunnah.com/', title: { ar: 'Sunnah.com (بالعربية والإنجليزية)', en: 'Sunnah.com (Arabic and English)', es: 'Sunnah.com (árabe e inglés)', fr: 'Sunnah.com (arabe et anglais)' } },
];
