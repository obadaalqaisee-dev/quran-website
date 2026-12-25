// The site's own reels («نفحات», features/reels.js). Files: assets/video/reels/<name>.mp4 and .webp (poster).
//
// Titles and descriptions say only what is written or shown in each video. Ayahs are never typed here: `quran`
// ([surah, first ayah, last ayah]) opens them in the verified Mushaf. Reciters are not named unless the video
// names them. The ids are also listed in backend/app/services/community.py (a test keeps them equal).

export const REEL_CATEGORIES = Object.freeze(['recitation', 'reminder', 'lesson']);

const files = (name) => ({ video: `assets/video/reels/${name}.mp4`, poster: `assets/video/reels/${name}.webp` });

export const REELS = Object.freeze([
  // Made for the site: scripts/render_quran_reels.mjs and scripts/render_narrated_reels.mjs.
  {
    id: 'reel-think-well', cat: 'reminder', ...files('think-well'), seconds: 87, quran: [12, 87, 87],
    title: { ar: 'حسن الظن بالله', en: 'Thinking well of Allah', es: 'Pensar bien de Allah', fr: 'Avoir une bonne opinion d’Allah' },
    desc: {
      ar: '«أنا عند ظن عبدي بي»: رجاء وتوبة وعمل. التلاوة: أبو بكر الشاطري. بالإنجليزية مع ترجمة عربية.',
      en: '“I am as My servant thinks of Me”: hope, repentance and work. Recitation: Abu Bakr al-Shatri. In English, with Arabic subtitles.',
      es: '«Yo soy como Mi siervo piensa de Mí»: esperanza, arrepentimiento y obras. Recitación: Abu Bakr al-Shatri. En inglés, con subtítulos en árabe.',
      fr: '« Je suis tel que Mon serviteur pense de Moi » : espoir, repentir et œuvres. Récitation : Abu Bakr al-Shatri. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-musa', cat: 'lesson', ...files('musa'), seconds: 189, quran: [28, 4, 13],
    title: { ar: 'قصة موسى عليه السلام', en: 'The story of Moses', es: 'La historia de Moisés', fr: 'L’histoire de Moïse' },
    desc: {
      ar: 'من ولادته إلى انفلاق البحر، كما في القرآن الكريم. التلاوة: أبو بكر الشاطري. بالإنجليزية مع ترجمة عربية.',
      en: 'From his birth to the parting of the sea, as told in the Quran. Recitation: Abu Bakr al-Shatri. In English, with Arabic subtitles.',
      es: 'De su nacimiento a la apertura del mar, según el Corán. Recitación: Abu Bakr al-Shatri. En inglés, con subtítulos en árabe.',
      fr: 'De sa naissance à l’ouverture de la mer, selon le Coran. Récitation : Abu Bakr al-Shatri. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-muhammad', cat: 'lesson', ...files('muhammad'), seconds: 137, quran: [21, 107, 107],
    title: { ar: 'سيرة النبي محمد ﷺ', en: 'The story of Prophet Muhammad ﷺ', es: 'La vida del Profeta Muhammad ﷺ', fr: 'La vie du Prophète Muhammad ﷺ' },
    desc: {
      ar: 'من مولده إلى وفاته ﷺ، من القرآن وصحيح البخاري. التلاوة: سعود الشريم. بالإنجليزية مع ترجمة عربية.',
      en: 'From his birth to his passing, from the Quran and Sahih al-Bukhari. Recitation: Saud al-Shuraim. In English, with Arabic subtitles.',
      es: 'De su nacimiento a su fallecimiento, según el Corán y Sahih al-Bujari. Recitación: Saud al-Shuraim. En inglés, con subtítulos en árabe.',
      fr: 'De sa naissance à son décès, selon le Coran et Sahih al-Bukhari. Récitation : Saud al-Shuraim. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-hearts-rest', cat: 'recitation', ...files('hearts-rest'), seconds: 19, quran: [13, 28, 28],
    title: { ar: 'طمأنينة القلوب', en: 'Hearts at rest', es: 'Corazones en calma', fr: 'Des cœurs apaisés' },
    desc: {
      ar: 'آية من سورة الرعد بصوت الشيخ أبو بكر الشاطري، على مشهد بحر هادئ.',
      en: 'An ayah from Surah ar-Ra’d, recited by Abu Bakr al-Shatri, over a calm sea.',
      es: 'Una aleya de la sura ar-Ra’d, recitada por Abu Bakr al-Shatri, sobre un mar en calma.',
      fr: 'Un verset de la sourate ar-Ra’d, récité par Abu Bakr al-Shatri, sur une mer calme.',
    },
  },
  {
    id: 'reel-look-at-the-sky', cat: 'reminder', ...files('look-at-the-sky'), seconds: 54, quran: [3, 190, 191],
    title: { ar: 'انظر إلى السماء', en: 'Look at the sky', es: 'Mira el cielo', fr: 'Regarde le ciel' },
    desc: {
      ar: 'دعوة إلى التفكّر في خلق السماوات والليل والنهار. بالإنجليزية مع ترجمة عربية.',
      en: 'An invitation to reflect on the heavens, the night and the day. In English, with Arabic subtitles.',
      es: 'Una invitación a reflexionar sobre los cielos, la noche y el día. En inglés, con subtítulos en árabe.',
      fr: 'Une invitation à méditer sur les cieux, la nuit et le jour. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-pray-1', cat: 'lesson', ...files('pray-1'), seconds: 63,
    title: { ar: 'تعلّم الصلاة ١: من القيام إلى الركوع', en: 'Learn to pray 1: standing and bowing', es: 'Aprende a rezar 1: de pie e inclinación', fr: 'Apprendre à prier 1 : debout et inclinaison' },
    desc: {
      ar: 'من استقبال القبلة إلى الرفع من الركوع، خطوة خطوة مع الرسوم. بالإنجليزية مع ترجمة عربية.',
      en: 'From facing the qibla to rising from the bow, step by step with drawings. In English, with Arabic subtitles.',
      es: 'De orientarse a la qibla a levantarse de la inclinación, paso a paso con dibujos. En inglés, con subtítulos en árabe.',
      fr: 'De l’orientation vers la qibla au relèvement de l’inclinaison, pas à pas avec des dessins. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-mercy', cat: 'recitation', ...files('mercy'), seconds: 27, quran: [39, 53, 53],
    title: { ar: 'لا تقنطوا من رحمة الله', en: 'Do not despair of Allah’s mercy', es: 'No desesperes de la misericordia de Allah', fr: 'Ne désespère pas de la miséricorde d’Allah' },
    desc: {
      ar: 'آية من سورة الزمر بصوت الشيخ أبو بكر الشاطري.',
      en: 'An ayah from Surah az-Zumar, recited by Abu Bakr al-Shatri.',
      es: 'Una aleya de la sura az-Zumar, recitada por Abu Bakr al-Shatri.',
      fr: 'Un verset de la sourate az-Zumar, récité par Abu Bakr al-Shatri.',
    },
  },
  {
    id: 'reel-pray-2', cat: 'lesson', ...files('pray-2'), seconds: 70,
    title: { ar: 'تعلّم الصلاة ٢: من السجود إلى التسليم', en: 'Learn to pray 2: prostration to tasleem', es: 'Aprende a rezar 2: de la postración al taslim', fr: 'Apprendre à prier 2 : de la prosternation au taslim' },
    desc: {
      ar: 'السجود والجلوس والتشهد والتسليم وعدد الركعات. بالإنجليزية مع ترجمة عربية.',
      en: 'Prostration, sitting, the tashahhud, the tasleem and the number of rak’ahs. In English, with Arabic subtitles.',
      es: 'La postración, el asiento, el tashahhud, el taslim y el número de rak’as. En inglés, con subtítulos en árabe.',
      fr: 'La prosternation, l’assise, le tashahhud, le taslim et le nombre de rak’as. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-within-yourself', cat: 'reminder', ...files('within-yourself'), seconds: 59, quran: [51, 20, 21],
    title: { ar: 'وفي نفسك آية', en: 'A sign within yourself', es: 'Una señal en ti mismo', fr: 'Un signe en toi-même' },
    desc: {
      ar: 'قلبك ونَفَسك وسمعك وبصرك: من أين جئنا؟ بالإنجليزية مع ترجمة عربية.',
      en: 'Your heart, your breath, your hearing and sight: where did we come from? In English, with Arabic subtitles.',
      es: 'Tu corazón, tu respiración, tu oído y tu vista: ¿de dónde venimos? En inglés, con subtítulos en árabe.',
      fr: 'Ton cœur, ton souffle, ton ouïe et ta vue : d’où venons-nous ? En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-ease', cat: 'recitation', ...files('ease'), seconds: 23, quran: [94, 5, 8],
    title: { ar: 'إن مع العسر يسرا', en: 'With hardship comes ease', es: 'Con la dificultad viene la facilidad', fr: 'Avec la difficulté vient la facilité' },
    desc: {
      ar: 'أواخر سورة الشرح بصوت الشيخ مشاري العفاسي، والليل ينقلب فجرًا.',
      en: 'The end of Surah ash-Sharh, recited by Mishary Al-Afasy, as night turns to dawn.',
      es: 'El final de la sura ash-Sharh, recitado por Mishary Al-Afasy, mientras la noche se vuelve alba.',
      fr: 'La fin de la sourate ash-Sharh, récitée par Mishary Al-Afasy, tandis que la nuit devient aube.',
    },
  },
  {
    id: 'reel-wudu', cat: 'lesson', ...files('wudu'), seconds: 73,
    title: { ar: 'تعلّم الوضوء', en: 'Learn wudu', es: 'Aprende el wudu', fr: 'Apprendre les ablutions' },
    desc: {
      ar: 'خطوات الوضوء بالترتيب مع الرسوم. بالإنجليزية مع ترجمة عربية.',
      en: 'The steps of wudu in order, with drawings. In English, with Arabic subtitles.',
      es: 'Los pasos del wudu en orden, con dibujos. En inglés, con subtítulos en árabe.',
      fr: 'Les étapes des ablutions dans l’ordre, avec des dessins. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-near', cat: 'recitation', ...files('near'), seconds: 29, quran: [2, 186, 186],
    title: { ar: 'فإني قريب', en: 'I am near', es: 'Estoy cerca', fr: 'Je suis proche' },
    desc: {
      ar: 'آية الدعاء من سورة البقرة بصوت الشيخ مشاري العفاسي.',
      en: 'The ayah of supplication from Surah al-Baqarah, recited by Mishary Al-Afasy.',
      es: 'La aleya de la súplica, de la sura al-Baqara, recitada por Mishary Al-Afasy.',
      fr: 'Le verset de l’invocation, de la sourate al-Baqara, récité par Mishary Al-Afasy.',
    },
  },
  {
    id: 'reel-what-is-islam', cat: 'lesson', ...files('what-is-islam'), seconds: 64, quran: [112, 1, 4],
    title: { ar: 'ما الإسلام؟', en: 'What is Islam?', es: '¿Qué es el islam?', fr: 'Qu’est-ce que l’islam ?' },
    desc: {
      ar: 'تعريف هادئ بالإسلام وبالله الواحد. بالإنجليزية مع ترجمة عربية.',
      en: 'A calm introduction to Islam and to the One God. In English, with Arabic subtitles.',
      es: 'Una presentación serena del islam y del Dios Único. En inglés, con subtítulos en árabe.',
      fr: 'Une présentation sereine de l’islam et du Dieu Unique. En anglais, sous-titré en arabe.',
    },
  },
  // Supplied by the owner.
  {
    // The owner's own video of the courtyard, with a part of the nasheed «تبصرة» by محمد المقيط (its line «فردوس الرحمن ظلال»).
    id: 'reel-al-aqsa', cat: 'reminder', ...files('al-aqsa'), seconds: 51, quran: [17, 1, 1],
    title: { ar: 'المسجد الأقصى: فردوس الرحمن ظلال', en: 'Al-Aqsa Mosque, with the nasheed “Firdaws”', es: 'La mezquita de Al-Aqsa, con el nasheed «Firdaws»', fr: 'La mosquée Al-Aqsa, avec le nasheed « Firdaws »' },
    desc: {
      ar: 'ساحات المسجد الأقصى المبارك والمسجد القبلي، مع نشيد «تبصرة» لمحمد المقيط.',
      en: 'The courtyards of Al-Aqsa and the Qibli Mosque, with the nasheed “Tabsirah” by Muhammad al-Muqit.',
      es: 'Los patios de Al-Aqsa y la mezquita Qibli, con el nasheed «Tabsirah» de Muhammad al-Muqit.',
      fr: 'Les cours d’Al-Aqsa et la mosquée Qibli, avec le nasheed « Tabsirah » de Muhammad al-Muqit.',
    },
  },
  {
    id: 'reel-firdaws', cat: 'recitation', ...files('firdaws'), wide: true, seconds: 21, quran: [23, 9, 11],
    title: { ar: 'ورثة الفردوس', en: 'The heirs of al-Firdaws', es: 'Los herederos del Firdaus', fr: 'Les héritiers du Firdaws' },
    desc: {
      ar: 'تلاوة من سورة المؤمنون عن المحافظين على صلواتهم وجزائهم.',
      en: 'A recitation from Surah al-Mu’minun about those who guard their prayers, and their reward.',
      es: 'Recitación de la sura al-Mu’minun sobre quienes cuidan sus oraciones y su recompensa.',
      fr: 'Récitation de la sourate al-Mu’minun sur ceux qui observent leurs prières, et leur récompense.',
    },
  },
  {
    id: 'reel-no-regret', cat: 'reminder', ...files('no-regret'), wide: true, seconds: 19,
    title: { ar: 'لا تندم على ما فات', en: 'Do not regret what has passed', es: 'No te lamentes por lo pasado', fr: 'Ne regrette pas ce qui est passé' },
    desc: {
      ar: 'تذكير بتسليم الأمر لله: كم من شيء كره الإنسان وقوعه فصارت العاقبة خيرًا له.',
      en: 'A reminder to entrust matters to Allah: how many things a person disliked turned out better for them.',
      es: 'Un recordatorio de confiar los asuntos a Allah: cuántas cosas que a uno le disgustaron acabaron siendo un bien.',
      fr: 'Un rappel de s’en remettre à Allah : combien de choses détestées se sont révélées être un bien.',
    },
  },
  {
    id: 'reel-sharia', cat: 'recitation', ...files('sharia'), seconds: 22, quran: [45, 18, 18],
    title: { ar: 'اتباع الشريعة', en: 'Following the Shariah', es: 'Seguir la Sharía', fr: 'Suivre la Charia' },
    desc: {
      ar: 'آية من سورة الجاثية، على مشهد من أمام كلية الشريعة.',
      en: 'An ayah from Surah al-Jathiyah, over a scene in front of a faculty of Shariah.',
      es: 'Una aleya de la sura al-Yaziya, con una escena ante una facultad de Sharía.',
      fr: 'Un verset de la sourate al-Jathiya, devant une faculté de Charia.',
    },
  },
  {
    id: 'reel-knowledge', cat: 'reminder', ...files('knowledge'), wide: true, seconds: 20,
    title: { ar: 'لا تتكلم في علم لا تحسنه', en: 'Do not speak without knowledge', es: 'No hables sin conocimiento', fr: 'Ne parle pas sans science' },
    desc: {
      ar: 'تحذير من الكلام في دين الله بغير علم.',
      en: 'A warning against speaking about the religion of Allah without knowledge.',
      es: 'Una advertencia contra hablar de la religión de Allah sin conocimiento.',
      fr: 'Une mise en garde contre le fait de parler de la religion d’Allah sans science.',
    },
  },
  {
    id: 'reel-recitation', cat: 'recitation', ...files('recitation'), seconds: 94,
    title: { ar: 'تلاوة خاشعة', en: 'A humble recitation', es: 'Una recitación con recogimiento', fr: 'Une récitation empreinte de recueillement' },
    desc: {
      ar: 'دقيقة ونصف من القرآن الكريم. أنصت بقلبك.',
      en: 'A minute and a half of the Holy Quran. Listen with your heart.',
      es: 'Un minuto y medio del Sagrado Corán. Escucha con el corazón.',
      fr: 'Une minute et demie du Saint Coran. Écoute avec ton cœur.',
    },
  },
  {
    id: 'reel-role-models', cat: 'reminder', ...files('role-models'), wide: true, seconds: 22,
    title: { ar: 'هنا مرّوا', en: 'Here they passed', es: 'Por aquí pasaron', fr: 'Ils sont passés par ici' },
    desc: {
      ar: 'الصحابة رضي الله عنهم: كانوا قدوةً للناس وقادةً أطهارًا.',
      en: 'The Companions, may Allah be pleased with them: role models for people, and pure leaders.',
      es: 'Los Compañeros, que Allah esté complacido con ellos: ejemplo para la gente y líderes puros.',
      fr: 'Les Compagnons, qu’Allah les agrée : des modèles pour les gens et des dirigeants purs.',
    },
  },
  {
    id: 'reel-tawheed-lesson', cat: 'lesson', ...files('tawheed-lesson'), seconds: 52,
    title: { ar: 'أهمية التوحيد والعقيدة', en: 'The importance of Tawhid and creed', es: 'La importancia del Tawhid y el credo', fr: 'L’importance du Tawhid et de la croyance' },
    desc: {
      ar: 'من الدروس العلمية من رحاب المسجد النبوي: لماذا يركّز أهل العلم على التوحيد.',
      en: 'From the lessons of the Prophet’s Mosque: why the people of knowledge focus on Tawhid.',
      es: 'De las lecciones de la Mezquita del Profeta: por qué la gente de conocimiento insiste en el Tawhid.',
      fr: 'Des leçons de la Mosquée du Prophète : pourquoi les gens de science insistent sur le Tawhid.',
    },
  },
  {
    id: 'reel-tawbah', cat: 'recitation', ...files('tawbah'), seconds: 107, quran: [9, 29, 31],
    title: { ar: 'من سورة التوبة', en: 'From Surah at-Tawbah', es: 'De la sura at-Tawba', fr: 'De la sourate at-Tawba' },
    desc: {
      ar: 'تلاوة من صلاة جماعة، مع ترجمة فرنسية على الشاشة. اقرأ التفسير في المصحف لفهم الآيات في سياقها.',
      en: 'Recited in a congregational prayer, with a French translation on screen. Read the tafsir in the Mushaf to understand the ayahs in context.',
      es: 'Recitada en una oración en congregación, con traducción francesa en pantalla. Lee el tafsir en el Mushaf para entender las aleyas en su contexto.',
      fr: 'Récitée lors d’une prière en commun, avec traduction française à l’écran. Lis le tafsir dans le Mushaf pour comprendre les versets dans leur contexte.',
    },
  },
  {
    id: 'reel-jihad-conditions', cat: 'lesson', ...files('jihad-conditions'), seconds: 163,
    title: { ar: 'شروط الجهاد عند العلماء', en: 'The conditions of jihad, by scholars', es: 'Las condiciones del yihad, según los sabios', fr: 'Les conditions du jihad, selon les savants' },
    desc: {
      ar: 'كلام الشيخ صالح الفوزان والشيخ صالح السحيمي والشيخ سليمان الرحيلي: أمره موكول إلى وليّ الأمر وله شروط، ولا يجوز للأفراد أن يعقدوا له الرايات. إعداد: سبيل الإيمان.',
      en: 'Shaykhs Salih al-Fawzan, Salih as-Suhaymi and Sulayman ar-Ruhayli: it is entrusted to the ruler and has conditions, and individuals may not raise banners for it. Made by Sabil al-Iman. In Arabic.',
      es: 'Los sheijs Salih al-Fawzan, Salih as-Suhaymi y Sulayman ar-Ruhayli: corresponde al gobernante y tiene condiciones, y los individuos no pueden alzar estandartes por su cuenta. Realizado por Sabil al-Iman. En árabe.',
      fr: 'Les cheikhs Salih al-Fawzan, Salih as-Suhaymi et Sulayman ar-Ruhayli : il relève du gouvernant et a des conditions, et les individus ne peuvent en lever l’étendard. Réalisé par Sabil al-Iman. En arabe.',
    },
  },
]);

/** The clips in a random order. A clip of FOLLOWS stays right after the one it continues. */
const FOLLOWS = { 'reel-pray-2': 'reel-pray-1' };
export function shuffledReels(random = Math.random) {
  const order = REELS.filter((r) => !FOLLOWS[r.id]);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.flatMap((r) => [r, ...REELS.filter((x) => FOLLOWS[x.id] === r.id)]);
}
