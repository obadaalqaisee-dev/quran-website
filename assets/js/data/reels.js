// The site's own reels («نفحات», features/reels.js). Files: assets/video/reels/<name>.mp4 and .webp (poster).
//
// Titles and descriptions say only what is written or shown in each video. Ayahs are never typed here: `quran`
// ([surah, first ayah, last ayah]) opens them in the verified Mushaf. Reciters are not named unless the video
// names them. The ids are also listed in backend/app/services/community.py (a test keeps them equal).

export const REEL_CATEGORIES = Object.freeze(['recitation', 'reminder', 'lesson']);

const files = (name) => ({ video: `assets/video/reels/${name}.mp4`, poster: `assets/video/reels/${name}.webp` });

export const REELS = Object.freeze([
  {
    id: 'reel-firdaws', cat: 'recitation', ...files('firdaws'), wide: true, seconds: 19, quran: [23, 9, 11],
    title: { ar: 'ورثة الفردوس', en: 'The heirs of al-Firdaws', es: 'Los herederos del Firdaus', fr: 'Les héritiers du Firdaws' },
    desc: {
      ar: 'تلاوة من سورة المؤمنون عن المحافظين على صلواتهم وجزائهم.',
      en: 'A recitation from Surah al-Mu’minun about those who guard their prayers, and their reward.',
      es: 'Recitación de la sura al-Mu’minun sobre quienes cuidan sus oraciones y su recompensa.',
      fr: 'Récitation de la sourate al-Mu’minun sur ceux qui observent leurs prières, et leur récompense.',
    },
  },
  {
    id: 'reel-no-regret', cat: 'reminder', ...files('no-regret'), wide: true, seconds: 16,
    title: { ar: 'لا تندم على ما فات', en: 'Do not regret what has passed', es: 'No te lamentes por lo pasado', fr: 'Ne regrette pas ce qui est passé' },
    desc: {
      ar: 'تذكير بتسليم الأمر لله: كم من شيء كره الإنسان وقوعه فصارت العاقبة خيرًا له.',
      en: 'A reminder to entrust matters to Allah: how many things a person disliked turned out better for them.',
      es: 'Un recordatorio de confiar los asuntos a Allah: cuántas cosas que a uno le disgustaron acabaron siendo un bien.',
      fr: 'Un rappel de s’en remettre à Allah : combien de choses détestées se sont révélées être un bien.',
    },
  },
  {
    id: 'reel-sharia', cat: 'recitation', ...files('sharia'), seconds: 19, quran: [45, 18, 18],
    title: { ar: 'اتباع الشريعة', en: 'Following the Shariah', es: 'Seguir la Sharía', fr: 'Suivre la Charia' },
    desc: {
      ar: 'آية من سورة الجاثية، على مشهد من أمام كلية الشريعة.',
      en: 'An ayah from Surah al-Jathiyah, over a scene in front of a faculty of Shariah.',
      es: 'Una aleya de la sura al-Yaziya, con una escena ante una facultad de Sharía.',
      fr: 'Un verset de la sourate al-Jathiya, devant une faculté de Charia.',
    },
  },
  {
    id: 'reel-knowledge', cat: 'reminder', ...files('knowledge'), wide: true, seconds: 18,
    title: { ar: 'لا تتكلم في علم لا تحسنه', en: 'Do not speak without knowledge', es: 'No hables sin conocimiento', fr: 'Ne parle pas sans science' },
    desc: {
      ar: 'تحذير من الكلام في دين الله بغير علم.',
      en: 'A warning against speaking about the religion of Allah without knowledge.',
      es: 'Una advertencia contra hablar de la religión de Allah sin conocimiento.',
      fr: 'Une mise en garde contre le fait de parler de la religion d’Allah sans science.',
    },
  },
  {
    id: 'reel-recitation', cat: 'recitation', ...files('recitation'), seconds: 91,
    title: { ar: 'تلاوة خاشعة', en: 'A humble recitation', es: 'Una recitación con recogimiento', fr: 'Une récitation empreinte de recueillement' },
    desc: {
      ar: 'دقيقة ونصف من القرآن الكريم. أنصت بقلبك.',
      en: 'A minute and a half of the Holy Quran. Listen with your heart.',
      es: 'Un minuto y medio del Sagrado Corán. Escucha con el corazón.',
      fr: 'Une minute et demie du Saint Coran. Écoute avec ton cœur.',
    },
  },
  {
    id: 'reel-role-models', cat: 'reminder', ...files('role-models'), wide: true, seconds: 20,
    title: { ar: 'هنا مرّوا', en: 'Here they passed', es: 'Por aquí pasaron', fr: 'Ils sont passés par ici' },
    desc: {
      ar: 'الصحابة رضي الله عنهم: كانوا قدوةً للناس وقادةً أطهارًا.',
      en: 'The Companions, may Allah be pleased with them: role models for people, and pure leaders.',
      es: 'Los Compañeros, que Allah esté complacido con ellos: ejemplo para la gente y líderes puros.',
      fr: 'Les Compagnons, qu’Allah les agrée : des modèles pour les gens et des dirigeants purs.',
    },
  },
  {
    id: 'reel-tawheed-lesson', cat: 'lesson', ...files('tawheed-lesson'), seconds: 49,
    title: { ar: 'أهمية التوحيد والعقيدة', en: 'The importance of Tawhid and creed', es: 'La importancia del Tawhid y el credo', fr: 'L’importance du Tawhid et de la croyance' },
    desc: {
      ar: 'من الدروس العلمية من رحاب المسجد النبوي: لماذا يركّز أهل العلم على التوحيد.',
      en: 'From the lessons of the Prophet’s Mosque: why the people of knowledge focus on Tawhid.',
      es: 'De las lecciones de la Mezquita del Profeta: por qué la gente de conocimiento insiste en el Tawhid.',
      fr: 'Des leçons de la Mosquée du Prophète : pourquoi les gens de science insistent sur le Tawhid.',
    },
  },
  {
    id: 'reel-tawbah', cat: 'recitation', ...files('tawbah'), seconds: 105, quran: [9, 29, 31],
    title: { ar: 'من سورة التوبة', en: 'From Surah at-Tawbah', es: 'De la sura at-Tawba', fr: 'De la sourate at-Tawba' },
    desc: {
      ar: 'تلاوة من صلاة جماعة، مع ترجمة فرنسية على الشاشة. اقرأ التفسير في المصحف لفهم الآيات في سياقها.',
      en: 'Recited in a congregational prayer, with a French translation on screen. Read the tafsir in the Mushaf to understand the ayahs in context.',
      es: 'Recitada en una oración en congregación, con traducción francesa en pantalla. Lee el tafsir en el Mushaf para entender las aleyas en su contexto.',
      fr: 'Récitée lors d’une prière en commun, avec traduction française à l’écran. Lis le tafsir dans le Mushaf pour comprendre les versets dans leur contexte.',
    },
  },
  {
    id: 'reel-jihad-conditions', cat: 'lesson', ...files('jihad-conditions'), seconds: 161,
    title: { ar: 'شروط الجهاد عند العلماء', en: 'The conditions of jihad, by scholars', es: 'Las condiciones del yihad, según los sabios', fr: 'Les conditions du jihad, selon les savants' },
    desc: {
      ar: 'كلام الشيخ صالح الفوزان والشيخ صالح السحيمي والشيخ سليمان الرحيلي: أمره موكول إلى وليّ الأمر وله شروط، ولا يجوز للأفراد أن يعقدوا له الرايات. إعداد: سبيل الإيمان.',
      en: 'Shaykhs Salih al-Fawzan, Salih as-Suhaymi and Sulayman ar-Ruhayli: it is entrusted to the ruler and has conditions, and individuals may not raise banners for it. Made by Sabil al-Iman. In Arabic.',
      es: 'Los sheijs Salih al-Fawzan, Salih as-Suhaymi y Sulayman ar-Ruhayli: corresponde al gobernante y tiene condiciones, y los individuos no pueden alzar estandartes por su cuenta. Realizado por Sabil al-Iman. En árabe.',
      fr: 'Les cheikhs Salih al-Fawzan, Salih as-Suhaymi et Sulayman ar-Ruhayli : il relève du gouvernant et a des conditions, et les individus ne peuvent en lever l’étendard. Réalisé par Sabil al-Iman. En arabe.',
    },
  },
]);
