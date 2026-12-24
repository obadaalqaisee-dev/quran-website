// Illustrated steps: the numbered legends of the prayer drawings and the twelve steps of wudu.
//
// The numbers match the gold/blue markers in assets/img/prayer/*.svg and assets/img/wudu/*.svg
// (scripts/illustrations.mjs). Every text exists in the four site languages.
//
// Wudu follows the full (Sunnah) description; `times` says how often, and each text separates what is
// obligatory from what is recommended. Where the four Sunni schools differ, `note` says so instead of
// presenting one view as agreed upon. No hadith is quoted here: the evidence is in the wudu lesson.

const l = (ar, en, es, fr) => ({ ar, en, es, fr });

/** Posture id → legend of its drawing, in marker order. */
export const POSTURE_POINTS = {
  qiyam: [
    l('الظهر معتدل', 'Back upright', 'Espalda erguida', 'Dos droit'),
    l('النظر إلى موضع السجود', 'Eyes on the place of prostration', 'La mirada en el lugar de la postración', 'Regard vers le lieu de la prosternation'),
    l('القدمان إلى القبلة بتباعد معتدل', 'Feet towards the qibla, comfortably apart', 'Pies hacia la alquibla, con separación moderada', 'Pieds vers la qibla, écart modéré'),
  ],
  takbir: [
    l('حيال الأذنين', 'Level with the ears', 'A la altura de las orejas', 'Au niveau des oreilles'),
    l('أو حذو المنكبين (وكلاهما وارد)', 'or level with the shoulders (both are reported)', 'o a la altura de los hombros (ambos están transmitidos)', 'ou au niveau des épaules (les deux sont rapportés)'),
    l('باطن الكفين إلى القبلة والأصابع ممدودة', 'Palms towards the qibla, fingers extended', 'Palmas hacia la alquibla, dedos extendidos', 'Paumes vers la qibla, doigts tendus'),
  ],
  qabd: [
    l('اليد اليمنى فوق اليسرى', 'Right hand on top', 'La mano derecha encima', 'Main droite au-dessus'),
    l('على ظهر الكف اليسرى أو الرسغ أو الساعد', 'on the back of the left hand, the wrist or the forearm', 'sobre el dorso de la mano izquierda, la muñeca o el antebrazo', 'sur le dos de la main gauche, le poignet ou l’avant-bras'),
  ],
  ruku: [
    l('الظهر مستوٍ', 'Back level', 'Espalda horizontal', 'Dos à l’horizontale'),
    l('الرأس حيال الظهر، لا يرفعه ولا يخفضه', 'Head in line with the back, neither raised nor lowered', 'Cabeza alineada con la espalda, ni alta ni baja', 'Tête alignée avec le dos, ni levée ni baissée'),
    l('اليدان على الركبتين مفرّجتي الأصابع', 'Hands on the knees, fingers spread', 'Manos en las rodillas, dedos separados', 'Mains sur les genoux, doigts écartés'),
  ],
  itidal: [
    l('الرفع حتى يعتدل قائمًا ويطمئن', 'Rise until fully upright, and be still', 'Levantarse hasta quedar erguido y en calma', 'Se relever complètement et s’immobiliser'),
    l('إرسال اليدين أو قبضهما: فيه خلاف', 'Hands hanging or folded: scholars differ', 'Manos sueltas o cruzadas: hay diferencia de opinión', 'Mains relâchées ou croisées : avis divergents'),
  ],
  sujud: [
    l('الجبهة مع الأنف', 'Forehead with the nose', 'La frente con la nariz', 'Le front avec le nez'),
    l('الكفان، والمرفقان مرفوعان عن الأرض', 'Both palms, with the elbows off the ground', 'Las dos palmas, con los codos levantados del suelo', 'Les deux paumes, coudes décollés du sol'),
    l('الركبتان', 'Both knees', 'Las dos rodillas', 'Les deux genoux'),
    l('أطراف القدمين، وأصابعهما إلى القبلة', 'The toes of both feet, pointing to the qibla', 'Los dedos de los pies, hacia la alquibla', 'Les orteils des deux pieds, vers la qibla'),
  ],
  jalsa: [
    l('القدم اليمنى منصوبة، وأصابعها إلى القبلة', 'Right foot upright, toes towards the qibla', 'Pie derecho erguido, dedos hacia la alquibla', 'Pied droit dressé, orteils vers la qibla'),
    l('القدم اليسرى مفروشة يجلس عليها', 'Sitting on the left foot, laid flat', 'Sentado sobre el pie izquierdo extendido', 'Assis sur le pied gauche posé à plat'),
    l('اليدان على الفخذين', 'Hands on the thighs', 'Manos sobre los muslos', 'Mains sur les cuisses'),
  ],
  tashahhud: [
    l('الإشارة بالسبابة اليمنى', 'Pointing with the right index finger', 'Señalar con el índice derecho', 'Pointer l’index droit'),
    l('القدم اليمنى منصوبة، والجلوس على اليسرى', 'Right foot upright, sitting on the left', 'Pie derecho erguido, sentado sobre el izquierdo', 'Pied droit dressé, assis sur le gauche'),
    l('اليدان على الفخذين، واليسرى مبسوطة', 'Hands on the thighs, the left one flat', 'Manos sobre los muslos, la izquierda extendida', 'Mains sur les cuisses, la gauche à plat'),
  ],
  tawarruk: [
    l('القدم اليمنى منصوبة', 'Right foot upright', 'Pie derecho erguido', 'Pied droit dressé'),
    l('القدم اليسرى خارجة من تحت الساق اليمنى', 'Left foot coming out under the right shin', 'El pie izquierdo sale bajo la pierna derecha', 'Pied gauche sortant sous la jambe droite'),
    l('الجلوس بالمقعدة على الأرض', 'Sitting on the floor', 'Sentado en el suelo', 'Assis sur le sol'),
  ],
  tasleem: [
    l('الالتفات عن اليمين أولًا', 'First to the right', 'Primero a la derecha', 'D’abord à droite'),
    l('ثم عن الشمال', 'then to the left', 'después a la izquierda', 'puis à gauche'),
  ],
};

const img = (id) => `assets/img/wudu/${id}.svg`;

const ARM_POINTS = [
  l('من أطراف الأصابع', 'From the fingertips', 'Desde la punta de los dedos', 'Du bout des doigts'),
  l('إلى المرفق، وهو داخل في الغسل', 'to the elbow, which is included', 'hasta el codo, incluido', 'jusqu’au coude inclus'),
];
const FOOT_POINTS = [
  l('الكعب (العظم الناتئ)، وهو داخل في الغسل', 'The ankle bone, which is included', 'El hueso del tobillo, incluido', 'L’os de la cheville, inclus'),
  l('تخليل ما بين الأصابع', 'Between the toes', 'Entre los dedos', 'Entre les orteils'),
  l('العقب', 'The heel', 'El talón', 'Le talon'),
];

/** The twelve steps of a complete wudu. times: 3 | 1 | 0 (0: no count). */
export const WUDU_STEPS = [
  {
    id: 'niyyah', img: img('niyyah'), times: 0,
    title: l('النية والتسمية', 'Intention and bismillah', 'La intención y el bismillah', 'L’intention et le bismillah'),
    ...l('ينوي الوضوء بقلبه ولا يتلفظ بالنية، ثم يقول: «بسم الله».',
      'Intend wudu in the heart, without saying the intention aloud, then say “Bismillah”.',
      'Se tiene la intención del wudu en el corazón, sin pronunciarla, y se dice «Bismillah».',
      'Avoir l’intention des ablutions dans le cœur, sans la prononcer, puis dire « Bismillah ».'),
    note: l('النية شرط عند الجمهور وسنة عند الحنفية. والتسمية سنة عند الجمهور، وواجبة مع التذكر في المشهور عند الحنابلة.',
      'The intention is required by the majority and a sunnah for the Hanafis. Bismillah is a sunnah for the majority, and obligatory when remembered in the well-known Hanbali view.',
      'La intención es requisito para la mayoría y sunna para los hanafíes. El bismillah es sunna para la mayoría y obligatorio, si se recuerda, en la opinión hanbalí conocida.',
      'L’intention est requise selon la majorité, sunna chez les hanafites. Le bismillah est une sunna selon la majorité, et obligatoire si l’on s’en souvient dans l’avis hanbalite connu.'),
    points: [
      l('النية محلها القلب', 'The intention is in the heart', 'La intención está en el corazón', 'L’intention est dans le cœur'),
      l('قول «بسم الله»', 'Saying “Bismillah”', 'Decir «Bismillah»', 'Dire « Bismillah »'),
    ],
  },
  {
    id: 'hands', img: img('hands'), times: 3,
    title: l('غسل الكفين', 'Washing the hands', 'Lavar las manos', 'Laver les mains'),
    ...l('يغسل كفيه ثلاث مرات في أول الوضوء، ويخلّل بين أصابعه. وهو سنة.',
      'Wash both hands three times at the start, passing the water between the fingers. This is a sunnah.',
      'Se lavan las dos manos tres veces al comienzo, pasando el agua entre los dedos. Es sunna.',
      'Laver les deux mains trois fois au début, en faisant passer l’eau entre les doigts. C’est une sunna.'),
    points: [
      l('تخليل ما بين الأصابع', 'Between the fingers', 'Entre los dedos', 'Entre les doigts'),
      l('الكف إلى الرسغ', 'The hand up to the wrist', 'La mano hasta la muñeca', 'La main jusqu’au poignet'),
    ],
  },
  {
    id: 'mouth', img: img('mouth'), times: 3,
    title: l('المضمضة', 'Rinsing the mouth', 'Enjuagar la boca', 'Rincer la bouche'),
    ...l('يأخذ الماء بكفه اليمنى فيدخله فمه ويديره فيه ثم يخرجه، ثلاث مرات.',
      'Take water in the right hand, put it in the mouth, swirl it round and spit it out, three times.',
      'Se toma agua con la mano derecha, se introduce en la boca, se mueve dentro y se expulsa, tres veces.',
      'Prendre de l’eau dans la main droite, la mettre en bouche, la faire tourner puis la rejeter, trois fois.'),
    note: l('المضمضة والاستنشاق واجبان عند الحنابلة (لأنهما من الوجه)، وسنة في الوضوء عند الحنفية والمالكية والشافعية.',
      'Rinsing the mouth and nose is obligatory for the Hanbalis (as part of the face) and a sunnah in wudu for the Hanafis, Malikis and Shafi‘is.',
      'Enjuagar boca y nariz es obligatorio para los hanbalíes (parte del rostro) y sunna en el wudu para hanafíes, malikíes y shafiíes.',
      'Rincer la bouche et le nez est obligatoire chez les hanbalites (partie du visage) et une sunna des ablutions chez les hanafites, malékites et chaféites.'),
    points: [
      l('إدارة الماء في الفم ثم إخراجه', 'Swirl the water in the mouth, then spit it out', 'Mover el agua en la boca y expulsarla', 'Faire tourner l’eau en bouche, puis la rejeter'),
      l('الماء بالكف اليمنى', 'Water in the right hand', 'El agua con la mano derecha', 'L’eau dans la main droite'),
    ],
  },
  {
    id: 'nose', img: img('nose'), times: 3,
    title: l('الاستنشاق والاستنثار', 'Rinsing the nose', 'Enjuagar la nariz', 'Rincer le nez'),
    ...l('يجذب الماء بأنفه من كفه اليمنى (الاستنشاق)، ثم يخرجه ممسكًا أنفه بأصابع يده اليسرى (الاستنثار)، ثلاث مرات. ويجوز أن يكون مع المضمضة من غَرفة واحدة. ولا يبالغ الصائم في الاستنشاق.',
      'Sniff water into the nose from the right hand, then blow it out while holding the nose with the fingers of the left hand, three times. It may be done with the mouth from one handful. A fasting person does not sniff deeply.',
      'Se aspira agua por la nariz desde la mano derecha y se expulsa sujetando la nariz con los dedos de la izquierda, tres veces. Puede hacerse junto con la boca con un solo puñado. Quien ayuna no aspira con fuerza.',
      'Aspirer l’eau par le nez depuis la main droite, puis la rejeter en tenant le nez avec les doigts de la main gauche, trois fois. On peut le faire avec la bouche d’une seule poignée. Le jeûneur n’aspire pas profondément.'),
    points: [
      l('إخراج الماء من الأنف', 'Blow the water out of the nose', 'Expulsar el agua de la nariz', 'Rejeter l’eau du nez'),
      l('بأصابع اليد اليسرى', 'with the fingers of the left hand', 'con los dedos de la mano izquierda', 'avec les doigts de la main gauche'),
    ],
  },
  {
    id: 'face', img: img('face'), times: 3,
    title: l('غسل الوجه', 'Washing the face', 'Lavar el rostro', 'Laver le visage'),
    ...l('يغسل وجهه كله: طولًا من منابت شعر الرأس إلى الذقن، وعرضًا من الأذن إلى الأذن. الواجب مرة تعمّ الوجه، والثلاث سنة. ويخلّل اللحية الكثيفة استحبابًا، ويغسل ما تحت الخفيفة.',
      'Wash the whole face: from the hairline to the chin, and from ear to ear. Once over the whole face is obligatory; three times is a sunnah. Running wet fingers through a thick beard is recommended; the skin under a thin beard is washed.',
      'Se lava todo el rostro: del nacimiento del cabello a la barbilla y de oreja a oreja. Una vez es obligatorio; tres, sunna. Se recomienda pasar los dedos mojados por la barba espesa; bajo la barba rala se lava la piel.',
      'Laver tout le visage : de la racine des cheveux au menton et d’une oreille à l’autre. Une fois est obligatoire, trois fois est une sunna. Passer les doigts mouillés dans la barbe épaisse est recommandé ; sous une barbe clairsemée, on lave la peau.'),
    points: [
      l('منابت شعر الرأس', 'The hairline', 'El nacimiento del cabello', 'La racine des cheveux'),
      l('الذقن', 'The chin', 'La barbilla', 'Le menton'),
      l('من الأذن إلى الأذن', 'From ear to ear', 'De oreja a oreja', 'D’une oreille à l’autre'),
    ],
  },
  {
    id: 'arm-right', img: img('arm-right'), times: 3,
    title: l('غسل اليد اليمنى إلى المرفق', 'Washing the right arm to the elbow', 'Lavar el brazo derecho hasta el codo', 'Laver le bras droit jusqu’au coude'),
    ...l('يغسل يده اليمنى من أطراف الأصابع إلى المرفق، ويدلكها باليسرى. ويدخل المرفق في الغسل، ويُغسل الكف مع الذراع هنا أيضًا. الواجب مرة، والثلاث سنة.', 'Wash the right arm from the fingertips to the elbow, rubbing it with the left hand. The elbow is included, and the hand is washed again with the arm. Once is obligatory; three times is a sunnah.', 'Se lava el brazo derecho desde la punta de los dedos hasta el codo, frotándolo con la mano izquierda. El codo se incluye y la mano se lava otra vez con el brazo. Una vez es obligatorio; tres, sunna.', 'Laver le bras droit du bout des doigts jusqu’au coude en le frottant avec la main gauche. Le coude est inclus et la main est lavée de nouveau avec le bras. Une fois est obligatoire, trois fois est une sunna.'),
    points: ARM_POINTS,
  },
  {
    id: 'arm-left', img: img('arm-left'), times: 3,
    title: l('غسل اليد اليسرى إلى المرفق', 'Washing the left arm to the elbow', 'Lavar el brazo izquierdo hasta el codo', 'Laver le bras gauche jusqu’au coude'),
    ...l('ثم يغسل يده اليسرى كذلك من أطراف الأصابع إلى المرفق. والبدء باليمنى سنة.', 'Then wash the left arm in the same way, from the fingertips to the elbow. Starting with the right is a sunnah.', 'Después se lava igual el brazo izquierdo, desde la punta de los dedos hasta el codo. Empezar por el derecho es sunna.', 'Laver ensuite de même le bras gauche, du bout des doigts jusqu’au coude. Commencer par le droit est une sunna.'),
    points: ARM_POINTS,
  },
  {
    id: 'head', img: img('head'), times: 1,
    title: l('مسح الرأس', 'Wiping the head', 'Pasar las manos por la cabeza', 'Passer les mains sur la tête'),
    ...l('يبلّ يديه بماء جديد ويمسح بهما رأسه مرة واحدة: يبدأ بمقدم رأسه ويذهب بهما إلى قفاه، ثم يردهما إلى المكان الذي بدأ منه.',
      'Wet both hands with fresh water and wipe the head once: from the front to the nape, then back to where you started.',
      'Se mojan ambas manos con agua nueva y se pasan por la cabeza una vez: de la frente a la nuca y de vuelta al punto de inicio.',
      'Mouiller les deux mains avec une eau nouvelle et les passer une fois sur la tête : du front à la nuque, puis retour au point de départ.'),
    note: l('مسح الرأس كله واجب عند المالكية والحنابلة، ويجزئ بعضه عند الشافعية، ورُبعه عند الحنفية.',
      'Wiping the whole head is obligatory for the Malikis and Hanbalis; part of it suffices for the Shafi‘is, and a quarter for the Hanafis.',
      'Pasar las manos por toda la cabeza es obligatorio para malikíes y hanbalíes; basta una parte para los shafiíes y un cuarto para los hanafíes.',
      'Essuyer toute la tête est obligatoire chez les malékites et les hanbalites ; une partie suffit chez les chaféites, un quart chez les hanafites.'),
    points: [
      l('البدء بمقدم الرأس', 'Start at the front of the head', 'Empezar por la parte delantera', 'Commencer par l’avant de la tête'),
      l('إلى القفا ثم الرجوع', 'to the nape, then back', 'hasta la nuca y volver', 'jusqu’à la nuque, puis revenir'),
    ],
  },
  {
    id: 'ears', img: img('ears'), times: 1,
    title: l('مسح الأذنين', 'Wiping the ears', 'Pasar los dedos por las orejas', 'Essuyer les oreilles'),
    ...l('يُدخل سبابتيه في صماخي أذنيه، ويمسح بإبهاميه ظاهرهما، مرة واحدة مع الرأس.',
      'Put the index fingers in the openings of the ears and wipe the backs of the ears with the thumbs, once, together with the head.',
      'Se introducen los índices en el orificio de las orejas y se pasa el pulgar por detrás, una vez, junto con la cabeza.',
      'Placer les index dans l’ouverture des oreilles et essuyer l’arrière avec les pouces, une fois, avec la tête.'),
    note: l('مسحهما واجب في المشهور عند الحنابلة لأنهما من الرأس، وسنة عند الجمهور.',
      'Obligatory in the well-known Hanbali view, as part of the head; a sunnah for the majority.',
      'Obligatorio en la opinión hanbalí conocida, como parte de la cabeza; sunna para la mayoría.',
      'Obligatoire dans l’avis hanbalite connu, car elles font partie de la tête ; sunna selon la majorité.'),
    points: [
      l('السبابة لباطن الأذن', 'Index finger: inside', 'Índice: por dentro', 'Index : l’intérieur'),
      l('الإبهام لظاهرها', 'Thumb: behind the ear', 'Pulgar: por detrás', 'Pouce : l’arrière'),
    ],
  },
  {
    id: 'foot-right', img: img('foot-right'), times: 3,
    title: l('غسل الرجل اليمنى إلى الكعبين', 'Washing the right foot to the ankles', 'Lavar el pie derecho hasta los tobillos', 'Laver le pied droit jusqu’aux chevilles'),
    ...l('يغسل رجله اليمنى إلى الكعبين، ويخلّل بين الأصابع، ويتعاهد العقب (مؤخر القدم) حتى لا يبقى موضع لم يصله الماء. الواجب مرة، والثلاث سنة.', 'Wash the right foot up to the ankles, passing the water between the toes and taking care of the heel so that no spot stays dry. Once is obligatory; three times is a sunnah.', 'Se lava el pie derecho hasta los tobillos, entre los dedos y cuidando el talón para que nada quede seco. Una vez es obligatorio; tres, sunna.', 'Laver le pied droit jusqu’aux chevilles, entre les orteils et en veillant au talon pour qu’aucun endroit ne reste sec. Une fois est obligatoire, trois fois est une sunna.'),
    points: FOOT_POINTS,
  },
  {
    id: 'foot-left', img: img('foot-left'), times: 3,
    title: l('غسل الرجل اليسرى إلى الكعبين', 'Washing the left foot to the ankles', 'Lavar el pie izquierdo hasta los tobillos', 'Laver le pied gauche jusqu’aux chevilles'),
    ...l('ثم يغسل رجله اليسرى كذلك إلى الكعبين.', 'Then wash the left foot in the same way, up to the ankles.', 'Después se lava igual el pie izquierdo, hasta los tobillos.', 'Laver ensuite de même le pied gauche, jusqu’aux chevilles.'),
    points: FOOT_POINTS,
  },
  {
    id: 'dhikr', img: img('dhikr'), times: 0,
    title: l('الذكر بعد الوضوء', 'The words after wudu', 'Las palabras tras el wudu', 'Les paroles après les ablutions'),
    ...l('يقول: «أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله». وهو سنة (الحديث ومصدره في الدرس).',
      'Say: “I bear witness that there is no god but Allah alone, without partner, and I bear witness that Muhammad is His servant and messenger.” This is a sunnah (the hadith and its source are in the lesson).',
      'Se dice: «Atestiguo que no hay dios sino Allah, Único, sin asociado, y atestiguo que Muhammad es Su siervo y Mensajero». Es sunna (el hadiz y su fuente están en la lección).',
      'Dire : « J’atteste qu’il n’y a de dieu qu’Allah, Seul, sans associé, et j’atteste que Muhammad est Son serviteur et Son messager. » C’est une sunna (hadith et source dans la leçon).'),
    note: l('ترتيب الأعضاء وموالاة غسلها: فرضان عند الحنابلة، والترتيب فرض عند الشافعية، والموالاة فرض عند المالكية، وكلاهما سنة عند الحنفية. والاحتياط المحافظة عليهما.',
      'Washing in order and without long gaps: both are obligatory for the Hanbalis; the order for the Shafi‘is; the continuity for the Malikis; both are sunnah for the Hanafis. It is safest to keep both.',
      'El orden y la continuidad: ambos obligatorios para los hanbalíes; el orden para los shafiíes; la continuidad para los malikíes; ambos sunna para los hanafíes. Lo más prudente es mantener los dos.',
      'L’ordre et la continuité : tous deux obligatoires chez les hanbalites ; l’ordre chez les chaféites ; la continuité chez les malékites ; tous deux sunna chez les hanafites. Le plus prudent est de respecter les deux.'),
    points: [l('الشهادتان', 'The two testimonies', 'Los dos testimonios', 'Les deux attestations')],
  },
];

/**
 * One rak‘ah at a glance, then the end of the prayer: [posture id, what is said]. The words are the ones already taught in
 * the lessons; the caption tells which takbir or phrase accompanies the movement.
 */
export const RAKAH_SEQUENCE = [
  ['takbir', l('«الله أكبر»', '“Allahu akbar”', '«Allahu akbar»', '« Allahu akbar »')],
  ['qabd', l('الفاتحة ثم ما تيسر من القرآن', 'Al-Fatihah, then some Quran', 'Al-Fatiha y algo del Corán', 'Al-Fatiha puis un passage du Coran')],
  ['ruku', l('«الله أكبر» ثم «سبحان ربي العظيم»', '“Allahu akbar”, then “Subhana rabbiyal-‘azim”', '«Allahu akbar» y «Subhana rabbiyal-‘azim»', '« Allahu akbar », puis « Subhana rabbiyal-‘azim »')],
  ['itidal', l('«سمع الله لمن حمده، ربنا ولك الحمد»', '“Sami‘a Allahu liman hamidah, rabbana wa lakal-hamd”', '«Sami‘a Allahu liman hamidah, rabbana wa lakal-hamd»', '« Sami‘a Allahu liman hamidah, rabbana wa lakal-hamd »')],
  ['sujud', l('«الله أكبر» ثم «سبحان ربي الأعلى»', '“Allahu akbar”, then “Subhana rabbiyal-a‘la”', '«Allahu akbar» y «Subhana rabbiyal-a‘la»', '« Allahu akbar », puis « Subhana rabbiyal-a‘la »')],
  ['jalsa', l('«الله أكبر» ثم «رب اغفر لي»', '“Allahu akbar”, then “Rabbighfir li”', '«Allahu akbar» y «Rabbighfir li»', '« Allahu akbar », puis « Rabbighfir li »')],
  ['sujud', l('السجدة الثانية كالأولى، ثم القيام للركعة التالية', 'Second prostration, then stand for the next rak‘ah', 'Segunda postración y de pie para la siguiente rak‘a', 'Seconde prosternation, puis debout pour la rak‘a suivante')],
  ['tashahhud', l('بعد الركعة الثانية: التشهد', 'After the second rak‘ah: the tashahhud', 'Tras la segunda rak‘a: el tashahhud', 'Après la deuxième rak‘a : le tashahhud')],
  ['tawarruk', l('في الأخيرة: التشهد والصلاة الإبراهيمية', 'In the last: the tashahhud and the Ibrahimi prayer', 'En la última: tashahhud y salat ibrahimiyya', 'Dans la dernière : tashahhud et prière ibrahimienne')],
  ['tasleem', l('«السلام عليكم ورحمة الله»', '“As-salamu ‘alaykum wa rahmatullah”', '«As-salamu ‘alaykum wa rahmatullah»', '« As-salamu ‘alaykum wa rahmatullah »')],
];
