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
    id: 'reel-think-well', cat: 'reminder', ...files('think-well'), seconds: 89, quran: [12, 87, 87],
    title: { ar: 'حسن الظن بالله', en: 'Thinking well of Allah', es: 'Pensar bien de Allah', fr: 'Avoir une bonne opinion d’Allah' },
    desc: {
      ar: '«أنا عند ظن عبدي بي»: رجاء وتوبة وعمل. التلاوة: أبو بكر الشاطري. بالإنجليزية مع ترجمة عربية.',
      en: '“I am as My servant thinks of Me”: hope, repentance and work. Recitation: Abu Bakr al-Shatri. In English, with Arabic subtitles.',
      es: '«Yo soy como Mi siervo piensa de Mí»: esperanza, arrepentimiento y obras. Recitación: Abu Bakr al-Shatri. En inglés, con subtítulos en árabe.',
      fr: '« Je suis tel que Mon serviteur pense de Moi » : espoir, repentir et œuvres. Récitation : Abu Bakr al-Shatri. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-musa', cat: 'lesson', ...files('musa'), seconds: 191, quran: [28, 4, 13],
    title: { ar: 'قصة موسى عليه السلام', en: 'The story of Moses', es: 'La historia de Moisés', fr: 'L’histoire de Moïse' },
    desc: {
      ar: 'من ولادته إلى انفلاق البحر، كما في القرآن الكريم. التلاوة: أبو بكر الشاطري. بالإنجليزية مع ترجمة عربية.',
      en: 'From his birth to the parting of the sea, as told in the Quran. Recitation: Abu Bakr al-Shatri. In English, with Arabic subtitles.',
      es: 'De su nacimiento a la apertura del mar, según el Corán. Recitación: Abu Bakr al-Shatri. En inglés, con subtítulos en árabe.',
      fr: 'De sa naissance à l’ouverture de la mer, selon le Coran. Récitation : Abu Bakr al-Shatri. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-muhammad', cat: 'lesson', ...files('muhammad'), seconds: 139, quran: [21, 107, 107],
    title: { ar: 'سيرة النبي محمد ﷺ', en: 'The story of Prophet Muhammad ﷺ', es: 'La vida del Profeta Muhammad ﷺ', fr: 'La vie du Prophète Muhammad ﷺ' },
    desc: {
      ar: 'من مولده إلى وفاته ﷺ، من القرآن وصحيح البخاري. التلاوة: سعود الشريم. بالإنجليزية مع ترجمة عربية.',
      en: 'From his birth to his passing, from the Quran and Sahih al-Bukhari. Recitation: Saud al-Shuraim. In English, with Arabic subtitles.',
      es: 'De su nacimiento a su fallecimiento, según el Corán y Sahih al-Bujari. Recitación: Saud al-Shuraim. En inglés, con subtítulos en árabe.',
      fr: 'De sa naissance à son décès, selon le Coran et Sahih al-Bukhari. Récitation : Saud al-Shuraim. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-hearts-rest', cat: 'recitation', ...files('hearts-rest'), seconds: 21, quran: [13, 28, 28],
    title: { ar: 'طمأنينة القلوب', en: 'Hearts at rest', es: 'Corazones en calma', fr: 'Des cœurs apaisés' },
    desc: {
      ar: 'آية من سورة الرعد بصوت الشيخ أبو بكر الشاطري.',
      en: 'An ayah from Surah ar-Ra’d, recited by Abu Bakr al-Shatri.',
      es: 'Una aleya de la sura ar-Ra’d, recitada por Abu Bakr al-Shatri.',
      fr: 'Un verset de la sourate ar-Ra’d, récité par Abu Bakr al-Shatri.',
    },
  },
  {
    id: 'reel-look-at-the-sky', cat: 'reminder', ...files('look-at-the-sky'), seconds: 55, quran: [3, 190, 191],
    title: { ar: 'انظر إلى السماء', en: 'Look at the sky', es: 'Mira el cielo', fr: 'Regarde le ciel' },
    desc: {
      ar: 'دعوة إلى التفكّر في خلق السماوات والليل والنهار. بالإنجليزية مع ترجمة عربية.',
      en: 'An invitation to reflect on the heavens, the night and the day. In English, with Arabic subtitles.',
      es: 'Una invitación a reflexionar sobre los cielos, la noche y el día. En inglés, con subtítulos en árabe.',
      fr: 'Une invitation à méditer sur les cieux, la nuit et le jour. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-pray-1', cat: 'lesson', ...files('pray-1'), seconds: 64,
    title: { ar: 'تعلّم الصلاة ١: من القيام إلى الركوع', en: 'Learn to pray 1: standing and bowing', es: 'Aprende a rezar 1: de pie e inclinación', fr: 'Apprendre à prier 1 : debout et inclinaison' },
    desc: {
      ar: 'من استقبال القبلة إلى الرفع من الركوع، خطوة خطوة. بالإنجليزية مع ترجمة عربية.',
      en: 'From facing the qibla to rising from the bow, step by step. In English, with Arabic subtitles.',
      es: 'De orientarse a la qibla a levantarse de la inclinación, paso a paso. En inglés, con subtítulos en árabe.',
      fr: 'De l’orientation vers la qibla au relèvement de l’inclinaison, pas à pas. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-mercy', cat: 'recitation', ...files('mercy'), seconds: 28, quran: [39, 53, 53],
    title: { ar: 'لا تقنطوا من رحمة الله', en: 'Do not despair of Allah’s mercy', es: 'No desesperes de la misericordia de Allah', fr: 'Ne désespère pas de la miséricorde d’Allah' },
    desc: {
      ar: 'آية من سورة الزمر بصوت الشيخ أبو بكر الشاطري.',
      en: 'An ayah from Surah az-Zumar, recited by Abu Bakr al-Shatri.',
      es: 'Una aleya de la sura az-Zumar, recitada por Abu Bakr al-Shatri.',
      fr: 'Un verset de la sourate az-Zumar, récité par Abu Bakr al-Shatri.',
    },
  },
  {
    id: 'reel-pray-2', cat: 'lesson', ...files('pray-2'), seconds: 72,
    title: { ar: 'تعلّم الصلاة ٢: من السجود إلى التسليم', en: 'Learn to pray 2: prostration to tasleem', es: 'Aprende a rezar 2: de la postración al taslim', fr: 'Apprendre à prier 2 : de la prosternation au taslim' },
    desc: {
      ar: 'السجود والجلوس والتشهد والتسليم وعدد الركعات. بالإنجليزية مع ترجمة عربية.',
      en: 'Prostration, sitting, the tashahhud, the tasleem and the number of rak’ahs. In English, with Arabic subtitles.',
      es: 'La postración, el asiento, el tashahhud, el taslim y el número de rak’as. En inglés, con subtítulos en árabe.',
      fr: 'La prosternation, l’assise, le tashahhud, le taslim et le nombre de rak’as. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-within-yourself', cat: 'reminder', ...files('within-yourself'), seconds: 60, quran: [51, 20, 21],
    title: { ar: 'وفي نفسك آية', en: 'A sign within yourself', es: 'Una señal en ti mismo', fr: 'Un signe en toi-même' },
    desc: {
      ar: 'قلبك ونَفَسك وسمعك وبصرك: من أين جئنا؟ بالإنجليزية مع ترجمة عربية.',
      en: 'Your heart, your breath, your hearing and sight: where did we come from? In English, with Arabic subtitles.',
      es: 'Tu corazón, tu respiración, tu oído y tu vista: ¿de dónde venimos? En inglés, con subtítulos en árabe.',
      fr: 'Ton cœur, ton souffle, ton ouïe et ta vue : d’où venons-nous ? En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-ease', cat: 'recitation', ...files('ease'), seconds: 24, quran: [94, 5, 8],
    title: { ar: 'إن مع العسر يسرا', en: 'With hardship comes ease', es: 'Con la dificultad viene la facilidad', fr: 'Avec la difficulté vient la facilité' },
    desc: {
      ar: 'أواخر سورة الشرح بصوت الشيخ مشاري العفاسي.',
      en: 'The end of Surah ash-Sharh, recited by Mishary Al-Afasy.',
      es: 'El final de la sura ash-Sharh, recitado por Mishary Al-Afasy.',
      fr: 'La fin de la sourate ash-Sharh, récitée par Mishary Al-Afasy.',
    },
  },
  {
    id: 'reel-wudu', cat: 'lesson', ...files('wudu'), seconds: 74,
    title: { ar: 'تعلّم الوضوء', en: 'Learn wudu', es: 'Aprende el wudu', fr: 'Apprendre les ablutions' },
    desc: {
      ar: 'خطوات الوضوء بالترتيب. بالإنجليزية مع ترجمة عربية.',
      en: 'The steps of wudu in order. In English, with Arabic subtitles.',
      es: 'Los pasos del wudu en orden. En inglés, con subtítulos en árabe.',
      fr: 'Les étapes des ablutions dans l’ordre. En anglais, sous-titré en arabe.',
    },
  },
  {
    id: 'reel-near', cat: 'recitation', ...files('near'), seconds: 31, quran: [2, 186, 186],
    title: { ar: 'فإني قريب', en: 'I am near', es: 'Estoy cerca', fr: 'Je suis proche' },
    desc: {
      ar: 'آية الدعاء من سورة البقرة بصوت الشيخ مشاري العفاسي.',
      en: 'The ayah of supplication from Surah al-Baqarah, recited by Mishary Al-Afasy.',
      es: 'La aleya de la súplica, de la sura al-Baqara, recitada por Mishary Al-Afasy.',
      fr: 'Le verset de l’invocation, de la sourate al-Baqara, récité par Mishary Al-Afasy.',
    },
  },
  {
    id: 'reel-what-is-islam', cat: 'lesson', ...files('what-is-islam'), seconds: 66, quran: [112, 1, 4],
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
    id: 'reel-al-aqsa', cat: 'reminder', ...files('al-aqsa'), seconds: 53, quran: [17, 1, 1],
    title: { ar: 'المسجد الأقصى: فردوس الرحمن ظلال', en: 'Al-Aqsa Mosque, with the nasheed “Firdaws”', es: 'La mezquita de Al-Aqsa, con el nasheed «Firdaws»', fr: 'La mosquée Al-Aqsa, avec le nasheed « Firdaws »' },
    desc: {
      ar: 'من نشيد «تبصرة» لمحمد المقيط.',
      en: 'From the nasheed “Tabsirah” by Muhammad al-Muqit.',
      es: 'Del nasheed «Tabsirah» de Muhammad al-Muqit.',
      fr: 'Extrait du nasheed « Tabsirah » de Muhammad al-Muqit.',
    },
  },
  {
    id: 'reel-firdaws', cat: 'recitation', ...files('firdaws'), wide: true, seconds: 23, quran: [23, 9, 11],
    title: { ar: 'ورثة الفردوس', en: 'The heirs of al-Firdaws', es: 'Los herederos del Firdaus', fr: 'Les héritiers du Firdaws' },
    desc: {
      ar: 'تلاوة من سورة المؤمنون عن المحافظين على صلواتهم وجزائهم.',
      en: 'A recitation from Surah al-Mu’minun about those who guard their prayers, and their reward.',
      es: 'Recitación de la sura al-Mu’minun sobre quienes cuidan sus oraciones y su recompensa.',
      fr: 'Récitation de la sourate al-Mu’minun sur ceux qui observent leurs prières, et leur récompense.',
    },
  },
  {
    id: 'reel-no-regret', cat: 'reminder', ...files('no-regret'), wide: true, seconds: 20,
    title: { ar: 'لا تندم على ما فات', en: 'Do not regret what has passed', es: 'No te lamentes por lo pasado', fr: 'Ne regrette pas ce qui est passé' },
    desc: {
      ar: 'تذكير بتسليم الأمر لله: كم من شيء كره الإنسان وقوعه فصارت العاقبة خيرًا له.',
      en: 'A reminder to entrust matters to Allah: how many things a person disliked turned out better for them.',
      es: 'Un recordatorio de confiar los asuntos a Allah: cuántas cosas que a uno le disgustaron acabaron siendo un bien.',
      fr: 'Un rappel de s’en remettre à Allah : combien de choses détestées se sont révélées être un bien.',
    },
  },
  {
    id: 'reel-sharia', cat: 'recitation', ...files('sharia'), seconds: 23, quran: [45, 18, 18],
    title: { ar: 'اتباع الشريعة', en: 'Following the Shariah', es: 'Seguir la Sharía', fr: 'Suivre la Charia' },
    desc: {
      ar: 'آية من سورة الجاثية في اتباع شريعة الله.',
      en: 'An ayah from Surah al-Jathiyah on following the Shariah of Allah.',
      es: 'Una aleya de la sura al-Yaziya sobre seguir la Sharía de Allah.',
      fr: 'Un verset de la sourate al-Jathiya sur le fait de suivre la Charia d’Allah.',
    },
  },
  {
    id: 'reel-knowledge', cat: 'reminder', ...files('knowledge'), wide: true, seconds: 22,
    title: { ar: 'لا تتكلم في علم لا تحسنه', en: 'Do not speak without knowledge', es: 'No hables sin conocimiento', fr: 'Ne parle pas sans science' },
    desc: {
      ar: 'تحذير من الكلام في دين الله بغير علم.',
      en: 'A warning against speaking about the religion of Allah without knowledge.',
      es: 'Una advertencia contra hablar de la religión de Allah sin conocimiento.',
      fr: 'Une mise en garde contre le fait de parler de la religion d’Allah sans science.',
    },
  },
  {
    id: 'reel-recitation', cat: 'recitation', ...files('recitation'), seconds: 96,
    title: { ar: 'تلاوة خاشعة', en: 'A humble recitation', es: 'Una recitación con recogimiento', fr: 'Une récitation empreinte de recueillement' },
    desc: {
      ar: 'دقيقة ونصف من القرآن الكريم. أنصت بقلبك.',
      en: 'A minute and a half of the Holy Quran. Listen with your heart.',
      es: 'Un minuto y medio del Sagrado Corán. Escucha con el corazón.',
      fr: 'Une minute et demie du Saint Coran. Écoute avec ton cœur.',
    },
  },
  {
    id: 'reel-role-models', cat: 'reminder', ...files('role-models'), wide: true, seconds: 24,
    title: { ar: 'هنا مرّوا', en: 'Here they passed', es: 'Por aquí pasaron', fr: 'Ils sont passés par ici' },
    desc: {
      ar: 'الصحابة رضي الله عنهم: كانوا قدوةً للناس وقادةً أطهارًا.',
      en: 'The Companions, may Allah be pleased with them: role models for people, and pure leaders.',
      es: 'Los Compañeros, que Allah esté complacido con ellos: ejemplo para la gente y líderes puros.',
      fr: 'Les Compagnons, qu’Allah les agrée : des modèles pour les gens et des dirigeants purs.',
    },
  },
  {
    id: 'reel-tawheed-lesson', cat: 'lesson', ...files('tawheed-lesson'), seconds: 54,
    title: { ar: 'أهمية التوحيد والعقيدة', en: 'The importance of Tawhid and creed', es: 'La importancia del Tawhid y el credo', fr: 'L’importance du Tawhid et de la croyance' },
    desc: {
      ar: 'من الدروس العلمية من رحاب المسجد النبوي: لماذا يركّز أهل العلم على التوحيد.',
      en: 'From the lessons of the Prophet’s Mosque: why the people of knowledge focus on Tawhid.',
      es: 'De las lecciones de la Mezquita del Profeta: por qué la gente de conocimiento insiste en el Tawhid.',
      fr: 'Des leçons de la Mosquée du Prophète : pourquoi les gens de science insistent sur le Tawhid.',
    },
  },
  {
    id: 'reel-tawbah', cat: 'recitation', ...files('tawbah'), seconds: 109, quran: [9, 29, 31],
    title: { ar: 'من سورة التوبة', en: 'From Surah at-Tawbah', es: 'De la sura at-Tawba', fr: 'De la sourate at-Tawba' },
    desc: {
      ar: 'تلاوة من صلاة جماعة، مع ترجمة فرنسية. اقرأ التفسير في المصحف لفهم الآيات في سياقها.',
      en: 'Recited in a congregational prayer, with a French translation. Read the tafsir in the Mushaf to understand the ayahs in context.',
      es: 'Recitada en una oración en congregación, con traducción francesa. Lee el tafsir en el Mushaf para entender las aleyas en su contexto.',
      fr: 'Récitée lors d’une prière en commun, avec traduction française. Lis le tafsir dans le Mushaf pour comprendre les versets dans leur contexte.',
    },
  },
  {
    id: 'reel-jihad-conditions', cat: 'lesson', ...files('jihad-conditions'), seconds: 165,
    title: { ar: 'شروط الجهاد عند العلماء', en: 'The conditions of jihad, by scholars', es: 'Las condiciones del yihad, según los sabios', fr: 'Les conditions du jihad, selon les savants' },
    desc: {
      ar: 'كلام الشيخ صالح الفوزان والشيخ صالح السحيمي والشيخ سليمان الرحيلي: أمره موكول إلى وليّ الأمر وله شروط، ولا يجوز للأفراد أن يعقدوا له الرايات. إعداد: سبيل الإيمان.',
      en: 'Shaykhs Salih al-Fawzan, Salih as-Suhaymi and Sulayman ar-Ruhayli: it is entrusted to the ruler and has conditions, and individuals may not raise banners for it. Made by Sabil al-Iman. In Arabic.',
      es: 'Los sheijs Salih al-Fawzan, Salih as-Suhaymi y Sulayman ar-Ruhayli: corresponde al gobernante y tiene condiciones, y los individuos no pueden alzar estandartes por su cuenta. Realizado por Sabil al-Iman. En árabe.',
      fr: 'Les cheikhs Salih al-Fawzan, Salih as-Suhaymi et Sulayman ar-Ruhayli : il relève du gouvernant et a des conditions, et les individus ne peuvent en lever l’étendard. Réalisé par Sabil al-Iman. En arabe.',
    },
  },
  // Supplied by the owner on 2026-12-28.
  {
    id: 'reel-fussilat', cat: 'recitation', ...files('fussilat'), seconds: 22, quran: [41, 9, 10],
    title: { ar: 'من سورة فصلت', en: 'From Surah Fussilat', es: 'De la sura Fussilat', fr: 'De la sourate Fussilat' },
    desc: {
      ar: 'تلاوة من سورة فصلت عن خلق الأرض وتوحيد رب العالمين.',
      en: 'A recitation from Surah Fussilat on the creation of the earth and the oneness of its Lord.',
      es: 'Recitación de la sura Fussilat sobre la creación de la tierra y la unicidad de su Señor.',
      fr: 'Récitation de la sourate Fussilat sur la création de la terre et l’unicité de son Seigneur.',
    },
  },
  {
    id: 'reel-shuara', cat: 'recitation', ...files('shuara'), wide: true, seconds: 51, quran: [26, 76, 80],
    title: { ar: 'الذي خلقني فهو يهدين', en: 'He created me, and He guides me', es: 'Él me creó y me guía', fr: 'Il m’a créé, et Il me guide' },
    desc: {
      ar: 'من دعوة إبراهيم عليه السلام في سورة الشعراء.',
      en: 'From the words of Abraham, peace be upon him, in Surah ash-Shu‘ara.',
      es: 'De las palabras de Abraham, la paz sea con él, en la sura ash-Shu‘ara.',
      fr: 'Des paroles d’Abraham, paix sur lui, dans la sourate ash-Shu‘ara.',
    },
  },
  {
    id: 'reel-ahzab', cat: 'recitation', ...files('ahzab'), wide: true, seconds: 29, quran: [33, 69, 71],
    title: { ar: 'وقولوا قولًا سديدًا', en: 'Speak words that are right', es: 'Hablad con rectitud', fr: 'Dites des paroles justes' },
    desc: {
      ar: 'خواتيم سورة الأحزاب: تقوى الله والقول السديد.',
      en: 'The end of Surah al-Ahzab, on fearing Allah and speaking rightly.',
      es: 'El final de la sura al-Ahzab, sobre temer a Allah y hablar con rectitud.',
      fr: 'La fin de la sourate al-Ahzab, sur la crainte d’Allah et la parole juste.',
    },
  },
  {
    id: 'reel-rectify', cat: 'reminder', ...files('rectify'), seconds: 19,
    title: { ar: 'اللهم أصلح لي ديني', en: 'O Allah, set right my religion', es: 'Oh Allah, rectifica mi religión', fr: 'Ô Allah, améliore ma religion' },
    desc: {
      ar: 'دعاء نبوي جامع (صحيح مسلم 2720)، مع ترجمة إنجليزية.',
      en: 'A comprehensive prophetic supplication (Sahih Muslim 2720), with an English translation.',
      es: 'Una súplica profética completa (Sahih Muslim 2720), con traducción inglesa.',
      fr: 'Une invocation prophétique complète (Sahih Muslim 2720), avec traduction anglaise.',
    },
  },
  {
    id: 'reel-adhkar-shield', cat: 'reminder', ...files('adhkar-shield'), seconds: 44, quran: [2, 285, 286],
    title: { ar: 'حافظ على أذكار الصباح والمساء', en: 'Keep the morning and evening adhkar', es: 'Mantén los adhkar de la mañana y la tarde', fr: 'Préserve les adhkar du matin et du soir' },
    desc: {
      ar: 'تذكير بفضل الأذكار، وبحديث الآيتين من آخر سورة البقرة.',
      en: 'A reminder of the virtue of the adhkar, and of the hadith on the last two ayahs of Surah al-Baqarah. In Arabic.',
      es: 'Un recordatorio del mérito de los adhkar y del hadiz sobre las dos últimas aleyas de la sura al-Baqara. En árabe.',
      fr: 'Un rappel du mérite des adhkar et du hadith sur les deux derniers versets de la sourate al-Baqara. En arabe.',
    },
  },
  {
    id: 'reel-hope-and-repent', cat: 'reminder', ...files('hope-and-repent'), seconds: 33,
    title: { ar: 'الله غفور رحيم لمن تاب', en: 'Allah forgives those who repent', es: 'Allah perdona a quien se arrepiente', fr: 'Allah pardonne à qui se repent' },
    desc: {
      ar: 'الرجاء يكون مع التوبة والأخذ بأسباب الرحمة، لا مع الإصرار على الذنب.',
      en: 'Hope goes with repentance and seeking the means of mercy, not with persisting in sin. In Arabic, with English subtitles.',
      es: 'La esperanza va con el arrepentimiento y con buscar la misericordia, no con persistir en el pecado. En árabe, con subtítulos en inglés.',
      fr: 'L’espoir va avec le repentir et la recherche de la miséricorde, non avec l’obstination dans le péché. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-save-yourselves', cat: 'reminder', ...files('save-yourselves'), wide: true, seconds: 58, quran: [66, 6, 6],
    title: { ar: 'قوا أنفسكم', en: 'Protect yourselves', es: 'Protegeos', fr: 'Préservez-vous' },
    desc: {
      ar: 'موعظة مؤثرة للشباب في ترك المعاصي ووقاية النفس من النار.',
      en: 'A moving admonition to young people to leave sins and protect themselves from the Fire. In Arabic, with English subtitles.',
      es: 'Una exhortación conmovedora a los jóvenes a dejar los pecados y protegerse del Fuego. En árabe, con subtítulos en inglés.',
      fr: 'Une exhortation émouvante aux jeunes à délaisser les péchés et à se préserver du Feu. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-la-ilaha', cat: 'lesson', ...files('la-ilaha'), seconds: 279,
    title: { ar: 'ما معنى لا إله إلا الله؟', en: 'What does “la ilaha illa Allah” mean?', es: '¿Qué significa «la ilaha illa Allah»?', fr: 'Que signifie « la ilaha illa Allah » ?' },
    desc: {
      ar: 'الشيخ عبد السلام الشويعر يشرح كلمة التوحيد: نفي وإثبات، ولا معبود بحق إلا الله.',
      en: 'Shaykh Abd as-Salam ash-Shuway‘ir explains the word of Tawhid: a negation and an affirmation. In Arabic.',
      es: 'El sheij Abd as-Salam ash-Shuway‘ir explica la palabra del Tawhid: una negación y una afirmación. En árabe.',
      fr: 'Le cheikh Abd as-Salam ash-Shuway‘ir explique la parole du Tawhid : une négation et une affirmation. En arabe.',
    },
  },
  {
    id: 'reel-christmas', cat: 'lesson', ...files('christmas'), wide: true, seconds: 29,
    title: { ar: 'التهنئة بعيد الميلاد', en: 'Greetings for Christmas', es: 'Felicitar la Navidad', fr: 'Les vœux de Noël' },
    desc: {
      ar: 'كلمة في ترك التهنئة بعيد الميلاد، لأن معناه عند أصحابه ينافي التوحيد.',
      en: 'A talk on why Muslims do not offer Christmas greetings: its meaning contradicts Tawhid. In Arabic, with English subtitles.',
      es: 'Una charla sobre por qué los musulmanes no felicitan la Navidad: su significado contradice el Tawhid. En árabe, con subtítulos en inglés.',
      fr: 'Pourquoi les musulmans ne présentent pas de vœux de Noël : son sens contredit le Tawhid. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-question-poem', cat: 'reminder', ...files('question-poem'), seconds: 64,
    title: { ar: 'أبيات «لنا سؤال»', en: 'The poem “We have a question”', es: 'El poema «Tenemos una pregunta»', fr: 'Le poème « Nous avons une question »' },
    desc: {
      ar: 'قصيدة في نفي ألوهية المسيح عليه السلام. إلقاء: عمر عبد العزيز.',
      en: 'An Arabic poem arguing that Jesus, peace be upon him, is not God. Read by Omar Abdulaziz.',
      es: 'Un poema árabe que argumenta que Jesús, la paz sea con él, no es Dios. Recitado por Omar Abdulaziz.',
      fr: 'Un poème arabe qui soutient que Jésus, paix sur lui, n’est pas Dieu. Dit par Omar Abdulaziz.',
    },
  },
  {
    id: 'reel-people-and-money', cat: 'reminder', ...files('people-and-money'), seconds: 79,
    title: { ar: 'رأيت الناس قد مالوا', en: 'I saw people lean towards wealth', es: 'Vi a la gente inclinarse hacia el dinero', fr: 'J’ai vu les gens pencher vers l’argent' },
    desc: {
      ar: 'أبيات في ميل الناس إلى صاحب المال.',
      en: 'Arabic verses on how people lean towards whoever has money.',
      es: 'Versos árabes sobre cómo la gente se inclina hacia quien tiene dinero.',
      fr: 'Des vers arabes sur la façon dont les gens penchent vers celui qui a de l’argent.',
    },
  },
  {
    id: 'reel-ibn-al-wardi', cat: 'reminder', ...files('ibn-al-wardi'), wide: true, seconds: 70,
    title: { ar: 'من لامية ابن الوردي', en: 'From the Lamiyyah of Ibn al-Wardi', es: 'De la Lamiyya de Ibn al-Wardi', fr: 'De la Lamiyya d’Ibn al-Wardi' },
    desc: {
      ar: 'أبيات في الزهد في الدنيا والتوكل، وأن قيمة المرء بعمله لا بأصله.',
      en: 'Arabic verses on not clinging to this world, on trust in Allah, and on worth by deeds rather than lineage.',
      es: 'Versos árabes sobre no aferrarse a este mundo, confiar en Allah y valer por las obras, no por el linaje.',
      fr: 'Des vers arabes sur le détachement de ce monde, la confiance en Allah et la valeur par les actes, non par la lignée.',
    },
  },
  {
    id: 'reel-umar-letter', cat: 'reminder', ...files('umar-letter'), seconds: 122, quran: [40, 3, 3],
    title: { ar: 'رسالة عمر إلى التاجر', en: 'Umar’s letter to the merchant', es: 'La carta de Umar al comerciante', fr: 'La lettre de Umar au marchand' },
    desc: {
      ar: 'كيف نصح عمر رضي الله عنه صاحبًا وقع في المعاصي بآية من سورة غافر، فتاب.',
      en: 'How Umar, may Allah be pleased with him, advised a friend who had fallen into sin with an ayah of Surah Ghafir. In Arabic.',
      es: 'Cómo Umar, que Allah esté complacido con él, aconsejó a un amigo caído en el pecado con una aleya de la sura Ghafir. En árabe.',
      fr: 'Comment Umar, qu’Allah l’agrée, conseilla un ami tombé dans le péché avec un verset de la sourate Ghafir. En arabe.',
    },
  },
  {
    id: 'reel-umar-islam', cat: 'lesson', ...files('umar-islam'), seconds: 701,
    title: { ar: 'قصة إسلام عمر بن الخطاب', en: 'How Umar ibn al-Khattab embraced Islam', es: 'Cómo Umar ibn al-Jattab abrazó el islam', fr: 'Comment Umar ibn al-Khattab embrassa l’islam' },
    desc: {
      ar: 'قصة إسلام الفاروق رضي الله عنه كما يرويها أهل السير، بالعامية المصرية.',
      en: 'The story of how Umar, may Allah be pleased with him, became Muslim, as told in the books of sirah. In Egyptian Arabic.',
      es: 'La historia de cómo Umar, que Allah esté complacido con él, se hizo musulmán, según los libros de la sira. En árabe egipcio.',
      fr: 'L’histoire de la conversion de Umar, qu’Allah l’agrée, selon les livres de la sira. En arabe égyptien.',
    },
  },
  {
    id: 'reel-madinah', cat: 'lesson', ...files('madinah'), wide: true, seconds: 463,
    title: { ar: 'كيف دخل الإسلام المدينة؟', en: 'How did Islam reach Madinah?', es: '¿Cómo llegó el islam a Medina?', fr: 'Comment l’islam est-il arrivé à Médine ?' },
    desc: {
      ar: 'لقاء النبي ﷺ بشباب الخزرج في منى، وما فتح الله به بعده. درس بالعامية المصرية.',
      en: 'The Prophet’s ﷺ meeting with young men of Khazraj at Mina, and what followed. A lesson in Egyptian Arabic.',
      es: 'El encuentro del Profeta ﷺ con jóvenes de Jazray en Mina y lo que siguió. Una lección en árabe egipcio.',
      fr: 'La rencontre du Prophète ﷺ avec des jeunes de Khazraj à Mina, et ce qui suivit. Une leçon en arabe égyptien.',
    },
  },
  {
    id: 'reel-abu-jahl', cat: 'lesson', ...files('abu-jahl'), seconds: 112,
    title: { ar: 'حق الغريب عند أبي جهل', en: 'The stranger’s due from Abu Jahl', es: 'El derecho del forastero ante Abu Yahl', fr: 'Le dû de l’étranger chez Abu Jahl' },
    desc: {
      ar: 'من قصص السيرة: نصرة النبي ﷺ لرجل ظلمه أبو جهل في ثمن بعيره. بالعامية المصرية.',
      en: 'From the sirah: the Prophet ﷺ helps a man whom Abu Jahl had cheated of the price of his camel. In Egyptian Arabic.',
      es: 'De la sira: el Profeta ﷺ ayuda a un hombre a quien Abu Yahl no pagó su camello. En árabe egipcio.',
      fr: 'De la sira : le Prophète ﷺ aide un homme à qui Abu Jahl n’avait pas payé son chameau. En arabe égyptien.',
    },
  },
  {
    id: 'reel-history-seth', cat: 'lesson', ...files('history-seth'), wide: true, seconds: 193,
    title: { ar: 'منظومة التاريخ: من شيث إلى لمك', en: 'History in verse: from Seth to Lamech', es: 'Historia en verso: de Set a Lamec', fr: 'L’histoire en vers : de Seth à Lamech' },
    desc: {
      ar: 'أبيات تاريخية مع شرح مختصر. تفاصيلها من روايات المؤرخين، وليست كلها ثابتة.',
      en: 'Arabic historical verses with short notes. Their details come from historians’ reports, not all of them established.',
      es: 'Versos históricos árabes con notas breves. Los detalles proceden de relatos de historiadores, no todos confirmados.',
      fr: 'Des vers historiques arabes avec de brèves notes. Les détails viennent de récits d’historiens, pas tous établis.',
    },
  },
  {
    id: 'reel-history-noah', cat: 'lesson', ...files('history-noah'), wide: true, seconds: 240,
    title: { ar: 'منظومة التاريخ: نوح وهود وصالح', en: 'History in verse: Noah, Hud and Salih', es: 'Historia en verso: Noé, Hud y Salih', fr: 'L’histoire en vers : Noé, Hud et Salih' },
    desc: {
      ar: 'أبيات عن نوح وهود وصالح عليهم السلام مع شرح مختصر. بعض تفاصيلها من روايات المؤرخين، وليست كلها ثابتة.',
      en: 'Arabic verses on Noah, Hud and Salih, peace be upon them, with short notes. Some details come from historians’ reports, not all of them established.',
      es: 'Versos árabes sobre Noé, Hud y Salih, la paz sea con ellos, con notas breves. Algunos detalles proceden de historiadores, no todos confirmados.',
      fr: 'Des vers arabes sur Noé, Hud et Salih, paix sur eux, avec de brèves notes. Certains détails viennent d’historiens, pas tous établis.',
    },
  },
  {
    id: 'reel-backbiting', cat: 'reminder', ...files('backbiting'), wide: true, seconds: 58,
    title: { ar: 'الغيبة تهدي حسناتك', en: 'Backbiting gives your good deeds away', es: 'La maledicencia regala tus buenas obras', fr: 'La médisance donne tes bonnes actions' },
    desc: {
      ar: 'هل تعطي مالك لأكثر شخص تكرهه؟ فكيف بحسناتك!',
      en: 'Would you give your money to the person you dislike most? Then why your good deeds? In Arabic, with English subtitles.',
      es: '¿Darías tu dinero a quien más detestas? ¿Y tus buenas obras? En árabe, con subtítulos en inglés.',
      fr: 'Donnerais-tu ton argent à celui que tu détestes le plus ? Et tes bonnes actions ? En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-second-chance', cat: 'reminder', ...files('second-chance'), wide: true, seconds: 18,
    title: { ar: 'العاصي إذا تاب', en: 'When a sinner repents', es: 'Cuando el pecador se arrepiente', fr: 'Quand le pécheur se repent' },
    desc: {
      ar: 'من تاب يُعان ويُعطى فرصة، ولا يُقال له منافق.',
      en: 'Whoever repents deserves another chance, not to be called a hypocrite. In Arabic, with English subtitles.',
      es: 'Quien se arrepiente merece otra oportunidad, no que lo llamen hipócrita. En árabe, con subtítulos en inglés.',
      fr: 'Qui se repent mérite une autre chance, non d’être traité d’hypocrite. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-seek-forgiveness', cat: 'reminder', ...files('seek-forgiveness'), wide: true, seconds: 33,
    title: { ar: 'استغفر ولو لم ترَ ذنبك', en: 'Seek forgiveness, even if you see no sin', es: 'Pide perdón aunque no veas tu falta', fr: 'Demande pardon, même sans voir ta faute' },
    desc: {
      ar: 'لا معصوم بيننا، والغفلة عن الذنب مصيبة أخرى.',
      en: 'None of us is free of sin, and not noticing it is another problem. In Arabic, with English subtitles.',
      es: 'Nadie está libre de pecado, y no darse cuenta es otro problema. En árabe, con subtítulos en inglés.',
      fr: 'Nul n’est exempt de péché, et ne pas le voir est un autre problème. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-forbid-wrong', cat: 'reminder', ...files('forbid-wrong'), seconds: 47,
    title: { ar: 'انصح ولو كنت مقصّرًا', en: 'Advise others, even if you fall short', es: 'Aconseja aunque tengas faltas', fr: 'Conseille, même si tu as des manquements' },
    desc: {
      ar: 'لو لم ينهَ عن المنكر إلا من لا يخطئ لانتشر الباطل.',
      en: 'If only the faultless spoke against wrong, it would spread. In Egyptian Arabic.',
      es: 'Si solo los intachables se opusieran al mal, este se extendería. En árabe egipcio.',
      fr: 'Si seuls les irréprochables s’opposaient au mal, il se répandrait. En arabe égyptien.',
    },
  },
  {
    id: 'reel-bidah-evidence', cat: 'reminder', ...files('bidah-evidence'), wide: true, seconds: 36,
    title: { ar: 'ما الدليل على أنه بدعة؟', en: 'What is the proof that it is an innovation?', es: '¿Cuál es la prueba de que es una innovación?', fr: 'Quelle est la preuve que c’est une innovation ?' },
    desc: {
      ar: 'العبادة هي التي تحتاج إلى دليل، وعدم الدليل عليها هو الدليل.',
      en: 'It is the act of worship that needs evidence, and its absence is the proof. In Arabic, with English subtitles.',
      es: 'Es el acto de adoración el que necesita prueba, y su ausencia es la prueba. En árabe, con subtítulos en inglés.',
      fr: 'C’est l’acte d’adoration qui exige une preuve, et son absence en est une. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-bracelet', cat: 'reminder', ...files('bracelet'), seconds: 57,
    title: { ar: 'أساور النساء للرجال؟', en: 'Women’s bracelets on men?', es: '¿Pulseras de mujer en los hombres?', fr: 'Des bracelets de femme pour les hommes ?' },
    desc: {
      ar: 'في ترك التشبه بالنساء في الزينة.',
      en: 'On men not imitating women in their adornment. In Arabic, with English subtitles.',
      es: 'Que los hombres no imiten a las mujeres en sus adornos. En árabe, con subtítulos en inglés.',
      fr: 'Que les hommes n’imitent pas les femmes dans leur parure. En arabe, sous-titré en anglais.',
    },
  },
  // Supplied by the owner on 2026-12-30; they end with the woven screen (scripts/end_card_weave.mjs).
  {
    id: 'reel-merry-christmas', cat: 'reminder', ...files('merry-christmas'), seconds: 72,
    title: { ar: 'ميري كريسماس؟ موقف وعقيدة', en: '“Merry Christmas?” A matter of creed', es: '¿«Feliz Navidad»? Una cuestión de credo', fr: '« Joyeux Noël » ? Une question de foi' },
    desc: {
      ar: 'حوار تمثيلي قصير في التمسك بالعقيدة وترك مشاركة غير المسلمين في أعيادهم الدينية.',
      en: 'A short acted dialogue on holding to one’s creed and not joining the religious festivals of others. In Arabic.',
      es: 'Un breve diálogo actuado sobre mantener el credo y no participar en las fiestas religiosas de otros. En árabe.',
      fr: 'Un court dialogue joué : garder sa foi et ne pas prendre part aux fêtes religieuses des autres. En arabe.',
    },
  },
  {
    id: 'reel-pray-in-shoes', cat: 'lesson', ...files('pray-in-shoes'), seconds: 37,
    title: { ar: 'هل تجوز الصلاة بالنعال؟', en: 'May one pray in shoes?', es: '¿Se puede rezar con zapatos?', fr: 'Peut-on prier avec ses chaussures ?' },
    desc: {
      ar: 'حوار تمثيلي: الإنكار بلا علم، وصلاة النبي ﷺ بنعليه.',
      en: 'An acted dialogue: objecting without knowledge, and the Prophet ﷺ praying in his sandals. In Arabic.',
      es: 'Un diálogo actuado: reprochar sin saber, y el Profeta ﷺ que rezó con sus sandalias. En árabe.',
      fr: 'Un dialogue joué : reprocher sans savoir, et le Prophète ﷺ qui a prié en sandales. En arabe.',
    },
  },
  {
    id: 'reel-zamzam', cat: 'reminder', ...files('zamzam'), seconds: 33,
    title: { ar: 'ماء زمزم لما شُرب له', en: 'Zamzam water is for what it is drunk for', es: 'El agua de Zamzam es para lo que se bebe', fr: 'L’eau de Zamzam est pour ce pour quoi on la boit' },
    desc: {
      ar: 'حوار تمثيلي قصير: اشرب ماء زمزم وادعُ الله.',
      en: 'A short acted dialogue: drink Zamzam water and call upon Allah. In Arabic.',
      es: 'Un breve diálogo actuado: bebe agua de Zamzam y suplica a Allah. En árabe.',
      fr: 'Un court dialogue joué : bois l’eau de Zamzam et invoque Allah. En arabe.',
    },
  },
  {
    id: 'reel-women-recitation', cat: 'lesson', ...files('women-recitation'), seconds: 59,
    title: { ar: 'استماع الرجل لتلاوة المرأة', en: 'A man listening to a woman’s recitation', es: 'Un hombre que escucha la recitación de una mujer', fr: 'Un homme qui écoute la récitation d’une femme' },
    desc: {
      ar: 'حوار تمثيلي في المسألة، ثم ترويج لتطبيق «صاد» لتعليم القرآن.',
      en: 'An acted dialogue on the question, followed by a promotion of the Quran-teaching app “Saad”. In Arabic.',
      es: 'Un diálogo actuado sobre la cuestión, seguido de una promoción de la aplicación «Saad» para aprender el Corán. En árabe.',
      fr: 'Un dialogue joué sur la question, suivi d’une promotion de l’application « Saad » d’apprentissage du Coran. En arabe.',
    },
  },
  {
    id: 'reel-say-sorry', cat: 'reminder', ...files('say-sorry'), seconds: 32,
    title: { ar: 'الاعتذار ليس ضعفًا', en: 'Saying sorry is not weakness', es: 'Pedir perdón no es debilidad', fr: 'S’excuser n’est pas une faiblesse' },
    desc: {
      ar: 'مشهد قصير: الضعف أن تخطئ وتكابر، لا أن تعتذر.',
      en: 'A short scene: weakness is being wrong and too proud to admit it, not apologising. In Arabic, with English subtitles.',
      es: 'Una escena breve: la debilidad es equivocarse y no admitirlo, no disculparse. En árabe, con subtítulos en inglés.',
      fr: 'Une courte scène : la faiblesse, c’est se tromper par orgueil, non s’excuser. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-utbah', cat: 'lesson', ...files('utbah'), seconds: 119,
    title: { ar: 'توبة عتبة الغلام', en: 'The repentance of Utbah al-Ghulam', es: 'El arrepentimiento de Utbah al-Ghulam', fr: 'Le repentir d’Utbah al-Ghulam' },
    desc: {
      ar: 'قصة مرسومة من أخبار السلف: دخل مجلس الحسن البصري فتاب.',
      en: 'An illustrated story of the early Muslims: he entered the circle of al-Hasan al-Basri and repented. In Arabic, with English subtitles.',
      es: 'Una historia ilustrada de los primeros musulmanes: entró en el círculo de al-Hasan al-Basri y se arrepintió. En árabe, con subtítulos en inglés.',
      fr: 'Une histoire illustrée des premiers musulmans : il entra dans le cercle d’al-Hasan al-Basri et se repentit. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-patched-cloak', cat: 'reminder', ...files('patched-cloak'), seconds: 73,
    title: { ar: 'خبايا الصالحين عند الموت', en: 'What the righteous kept for their last day', es: 'Lo que los piadosos guardaban para su último día', fr: 'Ce que les pieux gardaient pour leur dernier jour' },
    desc: {
      ar: 'قصة مرسومة: ثوب قيام الليل، وجبة الصدقة، وتراب الغزوات.',
      en: 'An illustrated story: the robe of night prayer, the cloak of charity and the dust of battles. In Arabic, with English subtitles.',
      es: 'Una historia ilustrada: la túnica del rezo nocturno, el manto de la caridad y el polvo de las batallas. En árabe, con subtítulos en inglés.',
      fr: 'Une histoire illustrée : l’habit de la prière nocturne, le manteau de l’aumône et la poussière des batailles. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-least-salawat', cat: 'lesson', ...files('least-salawat'), seconds: 371, quran: [33, 56, 56],
    title: { ar: 'أقل ما تكون به الصلاة على النبي ﷺ', en: 'The least wording of blessings on the Prophet ﷺ', es: 'La fórmula mínima de bendición al Profeta ﷺ', fr: 'La formule minimale de prière sur le Prophète ﷺ' },
    desc: {
      ar: 'شرح أ.د. عبد السلام الشويعر لأقوال الفقهاء في الصيغة المجزئة.',
      en: 'Prof. Abdus-Salam al-Shuway’ir explains the jurists’ views on the sufficient wording. In Arabic, with German subtitles.',
      es: 'El Prof. Abdus-Salam al-Shuway’ir explica las opiniones de los juristas sobre la fórmula suficiente. En árabe, con subtítulos en alemán.',
      fr: 'Le Pr Abdus-Salam al-Shuway’ir explique les avis des juristes sur la formule suffisante. En arabe, sous-titré en allemand.',
    },
  },
  {
    id: 'reel-after-adhan', cat: 'lesson', ...files('after-adhan'), seconds: 31,
    title: { ar: 'ماذا يقال بعد الأذان؟', en: 'What is said after the adhan?', es: '¿Qué se dice tras el adhan?', fr: 'Que dit-on après l’adhan ?' },
    desc: {
      ar: 'الصلاة على النبي ﷺ، ثم دعاء الوسيلة، ثم الدعاء بين الأذان والإقامة.',
      en: 'Blessings on the Prophet ﷺ, the supplication of al-Wasilah, then supplication before the iqamah. In Arabic, with English subtitles.',
      es: 'Bendiciones al Profeta ﷺ, la súplica de al-Wasila y la súplica antes de la iqama. En árabe, con subtítulos en inglés.',
      fr: 'La prière sur le Prophète ﷺ, l’invocation d’al-Wasila, puis l’invocation avant l’iqama. En arabe, sous-titré en anglais.',
    },
  },
  {
    id: 'reel-salaf-ramadan', cat: 'reminder', ...files('salaf-ramadan'), seconds: 35,
    title: { ar: 'أحوال السلف في استقبال رمضان', en: 'How the early Muslims welcomed Ramadan', es: 'Cómo recibían Ramadán los primeros musulmanes', fr: 'Comment les premiers musulmans accueillaient Ramadan' },
    desc: {
      ar: 'مطلع كلمة لأ.د. عبد السلام الشويعر بمناسبة قرب رمضان.',
      en: 'The opening of a talk by Prof. Abdus-Salam al-Shuway’ir as Ramadan draws near. In Arabic.',
      es: 'El comienzo de una charla del Prof. Abdus-Salam al-Shuway’ir ante la llegada de Ramadán. En árabe.',
      fr: 'Le début d’une causerie du Pr Abdus-Salam al-Shuway’ir à l’approche de Ramadan. En arabe.',
    },
  },
  {
    id: 'reel-rich-or-poor', cat: 'lesson', ...files('rich-or-poor'), seconds: 226,
    title: { ar: 'الغني الشاكر أم الفقير الصابر؟', en: 'The grateful rich or the patient poor?', es: '¿El rico agradecido o el pobre paciente?', fr: 'Le riche reconnaissant ou le pauvre patient ?' },
    desc: {
      ar: 'الشيخ عبد الرزاق البدر في المفاضلة بينهما، وتنبيه على أحاديث لا تصح.',
      en: 'Sheikh Abdur-Razzaq al-Badr on which is better, with a warning about unsound hadiths. In Arabic.',
      es: 'El sheij Abdur-Razzaq al-Badr sobre cuál es mejor, con una advertencia sobre hadices no auténticos. En árabe.',
      fr: 'Le cheikh Abdur-Razzaq al-Badr sur le meilleur des deux, avec une mise en garde contre des hadiths non authentiques. En arabe.',
    },
  },
  {
    id: 'reel-not-emotions', cat: 'reminder', ...files('not-emotions'), seconds: 21,
    title: { ar: 'ديننا ليس مبنيًا على العواطف', en: 'Our religion is not built on emotions', es: 'Nuestra religión no se basa en emociones', fr: 'Notre religion n’est pas bâtie sur les émotions' },
    desc: {
      ar: 'الشيخ سليمان الرحيلي: ديننا مبني على قال الله وقال رسوله ﷺ.',
      en: 'Sheikh Sulayman al-Ruhayli: it is built on what Allah and His Messenger ﷺ said. In Arabic.',
      es: 'El sheij Sulayman al-Ruhayli: se basa en lo que dijeron Allah y Su Mensajero ﷺ. En árabe.',
      fr: 'Le cheikh Sulayman al-Ruhayli : elle est bâtie sur la parole d’Allah et de Son Messager ﷺ. En arabe.',
    },
  },
  {
    id: 'reel-say-tawakkul', cat: 'lesson', ...files('say-tawakkul'), wide: true, seconds: 22,
    title: { ar: 'توكلت على الله وحده', en: 'I rely upon Allah alone', es: 'Me encomiendo solo a Allah', fr: 'Je m’en remets à Allah seul' },
    desc: {
      ar: 'تصحيح عبارة «توكلت على الله ثم عليك»: التوكل عبادة لا تُصرف إلا لله.',
      en: 'Correcting “I rely upon Allah, then upon you”: reliance is worship, for Allah alone. In Arabic.',
      es: 'Corrige «me encomiendo a Allah y luego a ti»: encomendarse es adoración, solo para Allah. En árabe.',
      fr: 'Corrige « je m’en remets à Allah, puis à toi » : s’en remettre est une adoration, pour Allah seul. En arabe.',
    },
  },
  {
    id: 'reel-sunrise-prayer', cat: 'lesson', ...files('sunrise-prayer'), seconds: 165,
    title: { ar: 'أجر الجلوس حتى الشروق', en: 'The reward of sitting until sunrise', es: 'La recompensa de quedarse hasta el amanecer', fr: 'La récompense de rester jusqu’au lever du soleil' },
    desc: {
      ar: 'شرح أجر الحجة والعمرة، والفرق بين أصل الأجر ومضاعفته، ومن حبسه العذر.',
      en: 'On the reward of a hajj and umrah, a reward and its multiplication, and those held back by an excuse. In Arabic.',
      es: 'Sobre la recompensa de un hajj y una umra, la recompensa y su multiplicación, y quien tiene excusa. En árabe.',
      fr: 'Sur la récompense d’un hajj et d’une omra, la récompense et sa multiplication, et ceux qu’une excuse retient. En arabe.',
    },
  },
  {
    id: 'reel-now-questioned', cat: 'reminder', ...files('now-questioned'), seconds: 70,
    title: { ar: 'إنه الآن يُسأل', en: 'He is being questioned now', es: 'Ahora mismo está siendo interrogado', fr: 'Il est interrogé en ce moment' },
    desc: {
      ar: 'تذكير بأول ليلة في القبر: اعمل ما دمت في فسحة.',
      en: 'A reminder of the first night in the grave: act while you still have time. In Arabic.',
      es: 'Un recordatorio de la primera noche en la tumba: actúa mientras tengas tiempo. En árabe.',
      fr: 'Un rappel de la première nuit dans la tombe : agis tant que tu en as le temps. En arabe.',
    },
  },
  {
    id: 'reel-procrastination', cat: 'reminder', ...files('procrastination'), seconds: 96,
    title: { ar: 'احذر «سوف»', en: 'Beware of “later”', es: 'Cuidado con el «luego»', fr: 'Gare au « plus tard »' },
    desc: {
      ar: 'أضر ما على المؤمن التسويف: من الصباح إلى المساء، ومن المساء إلى الصباح.',
      en: 'Nothing harms a believer like putting off: from morning to evening, and from evening to morning. In Arabic.',
      es: 'Nada daña más al creyente que aplazar: de la mañana a la tarde y de la tarde a la mañana. En árabe.',
      fr: 'Rien ne nuit plus au croyant que de remettre : du matin au soir, et du soir au matin. En arabe.',
    },
  },
  {
    id: 'reel-haram-income', cat: 'reminder', ...files('haram-income'), seconds: 33,
    title: { ar: 'المال الحرام وبركة البيت', en: 'Unlawful income and the blessing of a home', es: 'El dinero ilícito y la bendición del hogar', fr: 'L’argent illicite et la bénédiction du foyer' },
    desc: {
      ar: 'من أسباب قلة البركة وكثرة المشاكل في البيوت: التساهل في أكل الحرام.',
      en: 'Among the causes of lost blessing and discord at home: taking unlawful income lightly. In Arabic.',
      es: 'Entre las causas de la falta de bendición y la discordia en casa: tomar a la ligera lo ilícito. En árabe.',
      fr: 'Parmi les causes du manque de bénédiction et des disputes au foyer : prendre l’illicite à la légère. En arabe.',
    },
  },
  {
    id: 'reel-sleep-and-food', cat: 'reminder', ...files('sleep-and-food'), wide: true, seconds: 59,
    title: { ar: 'كثرة النوم والطعام', en: 'Too much sleep and food', es: 'Demasiado sueño y comida', fr: 'Trop de sommeil et de nourriture' },
    desc: {
      ar: 'النوم الكثير يجرّ نومًا أكثر، والشبع يثقل البدن ويقسي القلب.',
      en: 'Much sleep brings more sleep, and a full stomach weighs down the body and hardens the heart. In Arabic.',
      es: 'Mucho sueño trae más sueño, y la saciedad pesa en el cuerpo y endurece el corazón. En árabe.',
      fr: 'Beaucoup dormir appelle à dormir plus, et la satiété alourdit le corps et endurcit le cœur. En arabe.',
    },
  },
  {
    id: 'reel-never-said-no', cat: 'lesson', ...files('never-said-no'), seconds: 170,
    title: { ar: 'ما ردّ النبي ﷺ سائلًا', en: 'The Prophet ﷺ never turned away one who asked', es: 'El Profeta ﷺ nunca rechazó a quien pedía', fr: 'Le Prophète ﷺ ne repoussait pas qui demandait' },
    desc: {
      ar: 'قصة الغريب الذي أخذ أبو جهل ماله، وكيف ردّ له النبي ﷺ حقه.',
      en: 'The stranger whose money Abu Jahl had taken, and how the Prophet ﷺ got it back for him. In Arabic.',
      es: 'El forastero a quien Abu Yahl quitó su dinero, y cómo el Profeta ﷺ se lo recuperó. En árabe.',
      fr: 'L’étranger dont Abu Jahl avait pris l’argent, et comment le Prophète ﷺ le lui fit rendre. En arabe.',
    },
  },
  {
    id: 'reel-abu-talib', cat: 'lesson', ...files('abu-talib'), seconds: 242,
    title: { ar: 'النبي ﷺ بعد وفاة أبي طالب', en: 'The Prophet ﷺ after the death of Abu Talib', es: 'El Profeta ﷺ tras la muerte de Abu Talib', fr: 'Le Prophète ﷺ après la mort d’Abu Talib' },
    desc: {
      ar: 'من السيرة: كيف حمى أبو طالب ابن أخيه، وكيف اشتد الأذى بعد موته.',
      en: 'From the Prophet’s life: how Abu Talib protected his nephew, and how the harm grew after his death. In Arabic.',
      es: 'De la vida del Profeta: cómo Abu Talib protegió a su sobrino y cómo creció el daño tras su muerte. En árabe.',
      fr: 'De la vie du Prophète : comment Abu Talib protégea son neveu, et comment les torts s’aggravèrent après sa mort. En arabe.',
    },
  },
]);

/** The clips in a random order. A clip of FOLLOWS stays right after the one it continues. */
const FOLLOWS = { 'reel-pray-2': 'reel-pray-1', 'reel-history-noah': 'reel-history-seth' };
export function shuffledReels(random = Math.random) {
  const order = REELS.filter((r) => !FOLLOWS[r.id]);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.flatMap((r) => [r, ...REELS.filter((x) => FOLLOWS[x.id] === r.id)]);
}
