// Translations of the lesson texts (data/prayer-lessons.js, data/academy.js) and of the meanings of the adhkar, keyed by
// the Arabic text: [English, Spanish, French]. The Arabic stays the reference: hadith and adhkar are always shown in Arabic
// with the meaning below. A changed Arabic text without a new translation fails tests/unit/lesson-i18n.test.mjs.

const LANGS = ['en', 'es', 'fr'];

export const LESSON_TEXT = {
  "الشرط: ما يتوقف عليه صحة الصلاة، ويكون قبلها ويستمر معها. وشروط الصلاة تسعة:": [
    "A condition is what the validity of the prayer depends on; it comes before the prayer and lasts throughout it. There are nine conditions:",
    "La condición es aquello de lo que depende la validez de la oración; precede a la oración y la acompaña hasta el final. Son nueve:",
    "La condition est ce dont dépend la validité de la prière ; elle la précède et dure jusqu’à sa fin. Il y en a neuf :",
  ],
  "الإسلام.": [
    "Being Muslim.",
    "Ser musulmán.",
    "Être musulman.",
  ],
  "العقل.": [
    "Being of sound mind.",
    "Estar en uso de razón.",
    "Être sain d’esprit.",
  ],
  "التمييز (وهو في الغالب عند سبع سنين).": [
    "Discernment (usually from about seven years old).",
    "El discernimiento (normalmente hacia los siete años).",
    "Le discernement (en général vers sept ans).",
  ],
  "رفع الحدث (الطهارة بالوضوء أو الغسل أو التيمم عند العجز).": [
    "Ritual purity (by wudu, by ghusl, or by tayammum when water cannot be used).",
    "La pureza ritual (con wudu, con gusl o con tayammum si no se puede usar agua).",
    "La pureté rituelle (par les ablutions, le ghusl, ou le tayammum en cas d’incapacité).",
  ],
  "إزالة النجاسة من البدن والثوب والبقعة.": [
    "Removing impurity from the body, the clothes and the place.",
    "Quitar la impureza del cuerpo, la ropa y el lugar.",
    "Ôter l’impureté du corps, des vêtements et du lieu.",
  ],
  "ستر العورة.": [
    "Covering the ‘awrah.",
    "Cubrir la ‘awra.",
    "Couvrir la ‘awra.",
  ],
  "دخول الوقت.": [
    "The prayer time having begun.",
    "Que haya entrado el tiempo de la oración.",
    "L’entrée du temps de la prière.",
  ],
  "استقبال القبلة.": [
    "Facing the qibla.",
    "Orientarse hacia la alquibla.",
    "S’orienter vers la qibla.",
  ],
  "النية، ومحلها القلب.": [
    "The intention, whose place is the heart.",
    "La intención, cuyo lugar es el corazón.",
    "L’intention, dont la place est le cœur.",
  ],
  "دليل اشتراط الوقت.": [
    "Evidence that the time is a condition.",
    "Prueba de que el tiempo es condición.",
    "Preuve que le temps est une condition.",
  ],
  "دليل استقبال القبلة.": [
    "Evidence for facing the qibla.",
    "Prueba de orientarse hacia la alquibla.",
    "Preuve de l’orientation vers la qibla.",
  ],
  "استدل به العلماء على أخذ الزينة وستر العورة عند الصلاة.": [
    "Scholars cite it for dressing well and covering the ‘awrah in prayer.",
    "Los sabios lo citan para vestirse bien y cubrir la ‘awra en la oración.",
    "Les savants la citent pour la bonne tenue et le fait de couvrir la ‘awra dans la prière.",
  ],
  "«لا تُقبل صلاةٌ بغير طُهور»": [
    "“No prayer is accepted without purification.”",
    "«No se acepta oración sin purificación».",
    "« Aucune prière n’est acceptée sans purification. »",
  ],
  "رواه مسلم": [
    "Narrated by Muslim",
    "Transmitido por Muslim",
    "Rapporté par Muslim",
  ],
  "يذكر بعض العلماء الشروط بعدد آخر (فيُدخل بعضهم الطهارة من الحدث والخبث في شرط واحد مثلاً)، والمعنى متقارب. وتسقط بعض الشروط عند العجز، كمن لم يعرف جهة القبلة فاجتهد.": [
    "Some scholars count the conditions differently (some, for example, join purity from ritual and physical impurity in one condition), but the meaning is close. Some conditions are waived when one is unable, as for someone who does not know the direction of the qibla and does their best to find it.",
    "Algunos sabios cuentan las condiciones de otro modo (por ejemplo, unen en una sola la pureza ritual y la física), pero el sentido es cercano. Algunas condiciones se dispensan en caso de incapacidad, como quien no conoce la dirección de la alquibla y se esfuerza por hallarla.",
    "Certains savants comptent les conditions autrement (en réunissant par exemple la pureté rituelle et matérielle), mais le sens est proche. Certaines conditions tombent en cas d’incapacité, comme pour celui qui ignore la direction de la qibla et fait de son mieux.",
  ],
  "الركن: جزء من الصلاة لا تصح إلا به، ولا يسقط عمدًا ولا سهوًا ولا جهلًا؛ فمن تركه سهوًا وجب عليه أن يأتي به ويسجد للسهو. والأركان أربعة عشر:": [
    "A pillar is a part of the prayer without which it is not valid. It is not waived deliberately, by forgetting or by ignorance: whoever forgets one must perform it and make the prostration of forgetfulness. There are fourteen pillars:",
    "El pilar es una parte sin la cual la oración no es válida. No se dispensa ni a propósito, ni por olvido, ni por ignorancia: quien olvida uno debe realizarlo y hacer la postración del olvido. Los pilares son catorce:",
    "Le pilier est une partie sans laquelle la prière n’est pas valide. Il ne tombe ni volontairement, ni par oubli, ni par ignorance : qui en oublie un doit l’accomplir et faire la prosternation de l’oubli. Il y a quatorze piliers :",
  ],
  "القيام في الفريضة مع القدرة.": [
    "Standing in obligatory prayers, when able.",
    "Estar de pie en la oración obligatoria, si se puede.",
    "Se tenir debout dans la prière obligatoire, si l’on peut.",
  ],
  "تكبيرة الإحرام.": [
    "The opening takbir.",
    "El takbir de apertura.",
    "Le takbir d’ouverture.",
  ],
  "قراءة الفاتحة في كل ركعة (على تفصيل في حق المأموم).": [
    "Reciting al-Fatihah in every rak‘ah (with details for the one praying behind an imam).",
    "Recitar al-Fatiha en cada rak‘a (con detalles para quien reza tras un imam).",
    "Réciter al-Fatiha à chaque rak‘a (avec des détails pour celui qui prie derrière un imam).",
  ],
  "الركوع.": [
    "Bowing.",
    "La inclinación.",
    "L’inclinaison.",
  ],
  "الرفع من الركوع.": [
    "Rising from bowing.",
    "Levantarse de la inclinación.",
    "Se relever de l’inclinaison.",
  ],
  "الاعتدال قائمًا.": [
    "Standing upright afterwards.",
    "Quedar erguido después.",
    "Se tenir droit ensuite.",
  ],
  "السجود على الأعضاء السبعة.": [
    "Prostrating on the seven parts.",
    "Postrarse sobre las siete partes.",
    "Se prosterner sur les sept parties.",
  ],
  "الرفع من السجود.": [
    "Rising from prostration.",
    "Levantarse de la postración.",
    "Se relever de la prosternation.",
  ],
  "الجلوس بين السجدتين.": [
    "Sitting between the two prostrations.",
    "Sentarse entre las dos postraciones.",
    "S’asseoir entre les deux prosternations.",
  ],
  "الطمأنينة في جميع الأركان.": [
    "Stillness in all the pillars.",
    "La calma en todos los pilares.",
    "La quiétude dans tous les piliers.",
  ],
  "التشهد الأخير.": [
    "The final tashahhud.",
    "El último tashahhud.",
    "Le dernier tashahhud.",
  ],
  "الجلوس للتشهد الأخير.": [
    "Sitting for the final tashahhud.",
    "Sentarse para el último tashahhud.",
    "S’asseoir pour le dernier tashahhud.",
  ],
  "الصلاة على النبي ﷺ في التشهد الأخير.": [
    "Sending blessings on the Prophet ﷺ in the final tashahhud.",
    "Pedir bendiciones por el Profeta ﷺ en el último tashahhud.",
    "Prier sur le Prophète ﷺ dans le dernier tashahhud.",
  ],
  "التسليم.": [
    "The tasleem.",
    "El taslim.",
    "Le taslim.",
  ],
  "ويضيف كثير من العلماء «الترتيب بين الأركان» ركنًا.": [
    "Many scholars add “doing the pillars in order” as a pillar.",
    "Muchos sabios añaden como pilar «el orden entre los pilares».",
    "Beaucoup de savants ajoutent « l’ordre entre les piliers » comme pilier.",
  ],
  "دليل القيام.": [
    "Evidence for standing.",
    "Prueba de estar de pie.",
    "Preuve de la station debout.",
  ],
  "دليل الركوع والسجود.": [
    "Evidence for bowing and prostration.",
    "Prueba de la inclinación y la postración.",
    "Preuve de l’inclinaison et de la prosternation.",
  ],
  "«لا صلاة لمن لم يقرأ بفاتحة الكتاب»": [
    "“There is no prayer for whoever does not recite the Opening of the Book.”",
    "«No hay oración para quien no recita la Apertura del Libro».",
    "« Pas de prière pour qui ne récite pas l’Ouverture du Livre. »",
  ],
  "متفق عليه": [
    "Agreed upon (al-Bukhari and Muslim)",
    "Consensuado (al-Bujari y Muslim)",
    "Unanimement reconnu (al-Bukhari et Muslim)",
  ],
  "حديث «المسيء صلاته»: «… ثم اركع حتى تطمئن راكعًا، ثم ارفع حتى تعتدل قائمًا، ثم اسجد حتى تطمئن ساجدًا …» (مختصرًا)": [
    "The hadith of the man who prayed badly: “… then bow until you are at rest in bowing, then rise until you stand straight, then prostrate until you are at rest in prostration …” (abridged)",
    "El hadiz de quien rezaba mal: «… luego inclínate hasta estar en calma inclinado, levántate hasta quedar erguido y póstrate hasta estar en calma postrado …» (resumido)",
    "Le hadith de celui qui priait mal : « … puis incline-toi jusqu’à être en repos, relève-toi jusqu’à te tenir droit, puis prosterne-toi jusqu’à être en repos … » (abrégé)",
  ],
  "وهو أصل في وجوب الطمأنينة.": [
    "It is the basis for the obligation of stillness.",
    "Es la base de la obligación de la calma.",
    "C’est le fondement de l’obligation de quiétude.",
  ],
  "يختلف العلماء في بعض هذه الأركان: فالحنفية يجعلون قراءة الفاتحة واجبًا لا ركنًا، والمالكية والشافعية يرون أن الركن التسليمة الأولى فقط، بينما يرى الحنابلة التسليمتين ركنًا في الفريضة.": [
    "Scholars differ on some of these pillars: the Hanafis hold that reciting al-Fatihah is a wajib, not a pillar; the Malikis and Shafi‘is hold that only the first salam is a pillar, while the Hanbalis hold that both are pillars in obligatory prayers.",
    "Los sabios difieren en algunos de estos pilares: para los hanafíes recitar al-Fatiha es wajib y no pilar; para los malikíes y shafiíes solo el primer salam es pilar, y para los hanbalíes lo son los dos en la oración obligatoria.",
    "Les savants divergent sur certains de ces piliers : pour les hanafites, réciter al-Fatiha est un wajib et non un pilier ; pour les malékites et les chaféites, seul le premier salam est un pilier, tandis que les hanbalites comptent les deux dans la prière obligatoire.",
  ],
  "الواجب: تبطل الصلاة بتركه عمدًا، ويسقط بالسهو والجهل، ويُجبر بسجود السهو. وواجبات الصلاة ثمانية:": [
    "An obligation (wajib): omitting it deliberately invalidates the prayer; it is waived by forgetting or ignorance and made up by the prostration of forgetfulness. There are eight:",
    "La obligación (wajib): omitirla a propósito invalida la oración; se dispensa por olvido o ignorancia y se compensa con la postración del olvido. Son ocho:",
    "L’obligation (wajib) : l’omettre volontairement annule la prière ; elle tombe par oubli ou ignorance et se compense par la prosternation de l’oubli. Il y en a huit :",
  ],
  "جميع التكبيرات غير تكبيرة الإحرام (تكبيرات الانتقال).": [
    "All takbirs other than the opening one (when changing position).",
    "Todos los takbires salvo el de apertura (al cambiar de posición).",
    "Tous les takbirs autres que celui d’ouverture (aux changements de position).",
  ],
  "قول «سمع الله لمن حمده» للإمام والمنفرد.": [
    "Saying “Sami‘a Allahu liman hamidah” (imam and individual).",
    "Decir «Sami‘a Allahu liman hamidah» (imam y quien reza solo).",
    "Dire « Sami‘a Allahu liman hamidah » (imam et prieur seul).",
  ],
  "قول «ربنا ولك الحمد».": [
    "Saying “Rabbana wa lakal-hamd”.",
    "Decir «Rabbana wa lakal-hamd».",
    "Dire « Rabbana wa lakal-hamd ».",
  ],
  "قول «سبحان ربي العظيم» مرة في الركوع.": [
    "Saying “Subhana rabbiyal-‘azim” once in bowing.",
    "Decir «Subhana rabbiyal-‘azim» una vez en la inclinación.",
    "Dire « Subhana rabbiyal-‘azim » une fois en s’inclinant.",
  ],
  "قول «سبحان ربي الأعلى» مرة في السجود.": [
    "Saying “Subhana rabbiyal-a‘la” once in prostration.",
    "Decir «Subhana rabbiyal-a‘la» una vez en la postración.",
    "Dire « Subhana rabbiyal-a‘la » une fois en se prosternant.",
  ],
  "قول «رب اغفر لي» بين السجدتين.": [
    "Saying “Rabbighfir li” between the two prostrations.",
    "Decir «Rabbighfir li» entre las dos postraciones.",
    "Dire « Rabbighfir li » entre les deux prosternations.",
  ],
  "التشهد الأول.": [
    "The first tashahhud.",
    "El primer tashahhud.",
    "Le premier tashahhud.",
  ],
  "الجلوس للتشهد الأول.": [
    "Sitting for the first tashahhud.",
    "Sentarse para el primer tashahhud.",
    "S’asseoir pour le premier tashahhud.",
  ],
  "كان النبي ﷺ يقول في ركوعه: «سبحان ربي العظيم»، وفي سجوده: «سبحان ربي الأعلى»": [
    "The Prophet ﷺ used to say in his bowing: “Glory to my Lord, the Magnificent”, and in his prostration: “Glory to my Lord, the Most High”.",
    "El Profeta ﷺ decía al inclinarse: «Gloria a mi Señor, el Grandioso», y al postrarse: «Gloria a mi Señor, el Altísimo».",
    "Le Prophète ﷺ disait en s’inclinant : « Gloire à mon Seigneur, le Magnifique », et en se prosternant : « Gloire à mon Seigneur, le Très-Haut ».",
  ],
  "هذا التقسيم خاص بالمذهب الحنبلي؛ أما جمهور العلماء (المالكية والشافعية) فيعدّون أكثر هذه الأمور سننًا لا تبطل الصلاة بتركها. ويرى الحنفية أن الواجب قسم مستقل لكن بقائمة مختلفة.": [
    "This classification is specific to the Hanbali school. The majority (Malikis and Shafi‘is) count most of these as sunnahs whose omission does not invalidate the prayer. The Hanafis have a separate category of wajib, with a different list.",
    "Esta clasificación es propia de la escuela hanbalí. La mayoría (malikíes y shafiíes) considera casi todo esto sunna, cuya omisión no invalida la oración. Los hanafíes tienen una categoría aparte de wajib, con otra lista.",
    "Cette classification est propre à l’école hanbalite. La majorité (malékites et chaféites) compte la plupart de ces actes comme des sunnas dont l’omission n’annule pas la prière. Les hanafites ont une catégorie distincte de wajib, avec une autre liste.",
  ],
  "السنة: ما يُثاب فاعله ولا تبطل الصلاة بتركه، ولا يجب له سجود السهو (ويجوز). ومن سنن الصلاة:": [
    "A sunnah is rewarded, and omitting it does not invalidate the prayer nor require the prostration of forgetfulness (though it is allowed). Among the sunnahs of prayer:",
    "La sunna se recompensa; omitirla no invalida la oración ni exige la postración del olvido (aunque se permite). Entre las sunnas de la oración:",
    "La sunna est récompensée ; l’omettre n’annule pas la prière et n’impose pas la prosternation de l’oubli (qui reste permise). Parmi les sunnas de la prière :",
  ],
  "دعاء الاستفتاح، ومنه: «سبحانك اللهم وبحمدك، وتبارك اسمك، وتعالى جدك، ولا إله غيرك».": [
    "The opening supplication, for example: “Glory and praise to You, O Allah; blessed is Your name, exalted is Your majesty, and there is no god but You.”",
    "La súplica de apertura, por ejemplo: «Gloria y alabanza a Ti, oh Allah; bendito sea Tu nombre, exaltada Tu majestad, y no hay dios sino Tú».",
    "L’invocation d’ouverture, par exemple : « Gloire et louange à Toi, ô Allah ; béni soit Ton nom, exaltée soit Ta majesté, et il n’y a de dieu que Toi. »",
  ],
  "الاستعاذة والبسملة سرًا.": [
    "Seeking refuge in Allah and saying the basmala silently.",
    "Buscar refugio en Allah y decir la basmala en silencio.",
    "Chercher refuge auprès d’Allah et dire la basmala à voix basse.",
  ],
  "التأمين بعد الفاتحة.": [
    "Saying “Amin” after al-Fatihah.",
    "Decir «Amín» después de al-Fatiha.",
    "Dire « Amine » après al-Fatiha.",
  ],
  "قراءة سورة أو آيات بعد الفاتحة في الركعتين الأوليين.": [
    "Reciting a surah or some ayahs after al-Fatihah in the first two rak‘ahs.",
    "Recitar una sura o aleyas después de al-Fatiha en las dos primeras rak‘as.",
    "Réciter une sourate ou des versets après al-Fatiha dans les deux premières rak‘as.",
  ],
  "رفع اليدين عند تكبيرة الإحرام والركوع والرفع منه والقيام من التشهد الأول.": [
    "Raising the hands at the opening takbir, when bowing, when rising from it, and when standing up from the first tashahhud.",
    "Levantar las manos en el takbir de apertura, al inclinarse, al levantarse y al ponerse en pie tras el primer tashahhud.",
    "Lever les mains au takbir d’ouverture, à l’inclinaison, en s’en relevant et en se levant du premier tashahhud.",
  ],
  "وضع اليمنى على اليسرى في القيام.": [
    "Placing the right hand on the left while standing.",
    "Poner la mano derecha sobre la izquierda estando de pie.",
    "Poser la main droite sur la gauche en position debout.",
  ],
  "النظر إلى موضع السجود.": [
    "Looking at the place of prostration.",
    "Mirar al lugar de la postración.",
    "Regarder le lieu de la prosternation.",
  ],
  "الزيادة على تسبيحة واحدة في الركوع والسجود.": [
    "Saying the glorification more than once in bowing and prostration.",
    "Decir la glorificación más de una vez al inclinarse y postrarse.",
    "Dire la glorification plus d’une fois en s’inclinant et en se prosternant.",
  ],
  "الافتراش في التشهد الأول والتورك في الأخير.": [
    "Sitting in iftirash in the first tashahhud and in tawarruk in the last.",
    "Sentarse en iftirash en el primer tashahhud y en tawarruk en el último.",
    "S’asseoir en iftirash au premier tashahhud et en tawarruk au dernier.",
  ],
  "الدعاء قبل السلام.": [
    "Supplicating before the salam.",
    "Suplicar antes del salam.",
    "Invoquer avant le salam.",
  ],
  "كان رسول الله ﷺ يرفع يديه حذو منكبيه إذا افتتح الصلاة، وإذا كبّر للركوع، وإذا رفع رأسه من الركوع": [
    "The Messenger of Allah ﷺ used to raise his hands level with his shoulders when he began the prayer, when he said takbir to bow, and when he raised his head from bowing.",
    "El Mensajero de Allah ﷺ levantaba las manos a la altura de los hombros al empezar la oración, al decir el takbir para inclinarse y al levantar la cabeza de la inclinación.",
    "Le Messager d’Allah ﷺ levait les mains au niveau des épaules en commençant la prière, au takbir de l’inclinaison et en relevant la tête de l’inclinaison.",
  ],
  "متفق عليه (من حديث ابن عمر رضي الله عنهما)": [
    "Agreed upon (from Ibn ‘Umar, may Allah be pleased with him and his father)",
    "Consensuado (de Ibn ‘Umar, que Allah esté complacido con él y con su padre)",
    "Unanimement reconnu (d’après Ibn ‘Umar, qu’Allah l’agrée ainsi que son père)",
  ],
  "من السنن ما اختلف فيه العلماء، مثل «جلسة الاستراحة» قبل القيام إلى الركعة الثانية والرابعة: يستحبها بعضهم مطلقًا، ويراها آخرون لمن احتاج إليها لكبر أو ثقل، وهو اختيار الشيخ ابن عثيمين.": [
    "Scholars differ on some sunnahs, such as the short sitting of rest before standing for the second and fourth rak‘ah: some recommend it always; others only for whoever needs it because of age or weight, which is the choice of Sheikh Ibn Uthaymeen.",
    "Los sabios difieren en algunas sunnas, como el breve asiento de descanso antes de levantarse a la segunda y cuarta rak‘a: unos lo recomiendan siempre; otros solo a quien lo necesita por edad o peso, que es la elección del sheij Ibn Uthaymin.",
    "Les savants divergent sur certaines sunnas, comme la courte assise de repos avant de se lever pour la deuxième et la quatrième rak‘a : certains la recommandent toujours ; d’autres seulement à qui en a besoin (âge, poids), ce qui est le choix de Cheikh Ibn Uthaymin.",
  ],
  "آية الوضوء.": [
    "The ayah of wudu.",
    "La aleya del wudu.",
    "Le verset des ablutions.",
  ],
  "صفة الوضوء الكامل:": [
    "The complete wudu:",
    "El wudu completo:",
    "Les ablutions complètes :",
  ],
  "النية في القلب، ثم التسمية.": [
    "The intention in the heart, then saying bismillah.",
    "La intención en el corazón y luego el bismillah.",
    "L’intention dans le cœur, puis le bismillah.",
  ],
  "غسل الكفين ثلاثًا.": [
    "Washing the hands three times.",
    "Lavar las manos tres veces.",
    "Laver les mains trois fois.",
  ],
  "المضمضة والاستنشاق والاستنثار ثلاثًا.": [
    "Rinsing the mouth and the nose three times.",
    "Enjuagar la boca y la nariz tres veces.",
    "Rincer la bouche et le nez trois fois.",
  ],
  "غسل الوجه ثلاثًا (من منابت شعر الرأس إلى الذقن طولًا، ومن الأذن إلى الأذن عرضًا).": [
    "Washing the face three times (from the hairline to the chin, and from ear to ear).",
    "Lavar el rostro tres veces (del nacimiento del cabello a la barbilla y de oreja a oreja).",
    "Laver le visage trois fois (de la racine des cheveux au menton et d’une oreille à l’autre).",
  ],
  "غسل اليدين إلى المرفقين ثلاثًا، اليمنى ثم اليسرى.": [
    "Washing the arms to the elbows three times, the right then the left.",
    "Lavar los brazos hasta los codos tres veces, el derecho y luego el izquierdo.",
    "Laver les bras jusqu’aux coudes trois fois, le droit puis le gauche.",
  ],
  "مسح الرأس مرة واحدة: من مقدمه إلى قفاه ثم يردهما، ومسح الأذنين.": [
    "Wiping the head once, from the front to the nape and back, and wiping the ears.",
    "Pasar las manos por la cabeza una vez, de delante a la nuca y de vuelta, y por las orejas.",
    "Essuyer la tête une fois, de l’avant à la nuque et retour, puis les oreilles.",
  ],
  "غسل الرجلين إلى الكعبين ثلاثًا، اليمنى ثم اليسرى.": [
    "Washing the feet to the ankles three times, the right then the left.",
    "Lavar los pies hasta los tobillos tres veces, el derecho y luego el izquierdo.",
    "Laver les pieds jusqu’aux chevilles trois fois, le droit puis le gauche.",
  ],
  "الذكر بعده: «أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله».": [
    "Then the words: “I bear witness that there is no god but Allah alone, without partner, and I bear witness that Muhammad is His servant and messenger.”",
    "Después se dice: «Atestiguo que no hay dios sino Allah, Único, sin asociado, y que Muhammad es Su siervo y Mensajero».",
    "Puis dire : « J’atteste qu’il n’y a de dieu qu’Allah, Seul, sans associé, et que Muhammad est Son serviteur et Son messager. »",
  ],
  "فروض الوضوء ستة: غسل الوجه (ومنه المضمضة والاستنشاق)، وغسل اليدين مع المرفقين، ومسح الرأس كله (ومنه الأذنان)، وغسل الرجلين مع الكعبين، والترتيب، والموالاة.": [
    "The obligations of wudu are six: washing the face (including the mouth and nose), washing the arms with the elbows, wiping the whole head (including the ears), washing the feet with the ankles, the order, and continuity.",
    "Las obligaciones del wudu son seis: lavar el rostro (con boca y nariz), lavar los brazos con los codos, pasar las manos por toda la cabeza (con las orejas), lavar los pies con los tobillos, el orden y la continuidad.",
    "Les obligations des ablutions sont six : laver le visage (bouche et nez compris), laver les bras avec les coudes, essuyer toute la tête (oreilles comprises), laver les pieds avec les chevilles, l’ordre et la continuité.",
  ],
  "من نواقض الوضوء: الخارج من السبيلين، والنوم المستغرق، وزوال العقل.": [
    "Among the things that break wudu: whatever comes out of the private parts, deep sleep, and loss of consciousness.",
    "Entre lo que anula el wudu: lo que sale por las partes íntimas, el sueño profundo y la pérdida de la conciencia.",
    "Parmi ce qui annule les ablutions : ce qui sort des parties intimes, le sommeil profond et la perte de conscience.",
  ],
  "«من توضأ نحو وضوئي هذا ثم صلى ركعتين لا يحدّث فيهما نفسه غُفر له ما تقدم من ذنبه»": [
    "“Whoever performs wudu like this wudu of mine, then prays two rak‘ahs without letting his mind wander, his past sins are forgiven.”",
    "«A quien haga el wudu como este wudu mío y luego rece dos rak‘as sin distraerse en ellas, se le perdonan sus faltas pasadas».",
    "« Quiconque fait ses ablutions comme les miennes que voici, puis prie deux rak‘as sans s’y laisser distraire, ses péchés passés lui sont pardonnés. »",
  ],
  "متفق عليه (من حديث عثمان رضي الله عنه)": [
    "Agreed upon (from ‘Uthman, may Allah be pleased with him)",
    "Consensuado (de ‘Uthman, que Allah esté complacido con él)",
    "Unanimement reconnu (d’après ‘Uthman, qu’Allah l’agrée)",
  ],
  "ذكر ما بعد الوضوء: «أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله»": [
    "The words after wudu: “I bear witness that there is no god but Allah alone, without partner, and I bear witness that Muhammad is His servant and messenger.”",
    "Las palabras tras el wudu: «Atestiguo que no hay dios sino Allah, Único, sin asociado, y que Muhammad es Su siervo y Mensajero».",
    "Les paroles après les ablutions : « J’atteste qu’il n’y a de dieu qu’Allah, Seul, sans associé, et que Muhammad est Son serviteur et Son messager. »",
  ],
  "اختلف العلماء في بعض النواقض: كأكل لحم الإبل (ينقض عند الحنابلة، واختاره الشيخ ابن عثيمين، والجمهور على عدم النقض)، ومسّ الذكر، ومسّ المرأة. وفي مسح الرأس: يوجب الحنابلة والمالكية مسحه كله، ويكفي بعضه عند الحنفية والشافعية.": [
    "Scholars differ on some things that break wudu, such as eating camel meat (it does for the Hanbalis, and Sheikh Ibn Uthaymeen chose this; the majority say it does not), touching the private part, and touching a woman. On wiping the head: the Hanbalis and Malikis require the whole head; part of it is enough for the Hanafis and Shafi‘is.",
    "Los sabios difieren en algunas causas que anulan el wudu, como comer carne de camello (lo anula para los hanbalíes, elección del sheij Ibn Uthaymin; la mayoría dice que no), tocar el miembro y tocar a una mujer. Sobre la cabeza: los hanbalíes y malikíes exigen toda; a los hanafíes y shafiíes les basta una parte.",
    "Les savants divergent sur certaines causes d’annulation : manger de la viande de chameau (elle annule chez les hanbalites, choix de Cheikh Ibn Uthaymin ; la majorité dit que non), toucher la partie intime, toucher une femme. Pour la tête : les hanbalites et les malékites exigent la totalité ; une partie suffit chez les hanafites et les chaféites.",
  ],
  "«صلّوا كما رأيتموني أصلي»": [
    "“Pray as you have seen me pray.”",
    "«Rezad como me habéis visto rezar».",
    "« Priez comme vous m’avez vu prier. »",
  ],
  "رواه البخاري": [
    "Narrated by al-Bukhari",
    "Transmitido por al-Bujari",
    "Rapporté par al-Bukhari",
  ],
  "ترتيب الركعة الواحدة: تكبير، (استفتاح في الأولى)، استعاذة وبسملة، الفاتحة، قراءة ما تيسر (في الأوليين)، ركوع، رفع واعتدال، سجدة، جلسة، سجدة ثانية، ثم القيام للركعة التالية أو الجلوس للتشهد.": [
    "The order of one rak‘ah: takbir, (opening supplication in the first), seeking refuge and basmala, al-Fatihah, some Quran (in the first two), bowing, rising and standing straight, prostration, sitting, second prostration, then standing for the next rak‘ah or sitting for the tashahhud.",
    "Orden de una rak‘a: takbir, (súplica de apertura en la primera), refugio y basmala, al-Fatiha, algo del Corán (en las dos primeras), inclinación, levantarse y erguirse, postración, asiento, segunda postración, y luego levantarse a la siguiente o sentarse para el tashahhud.",
    "L’ordre d’une rak‘a : takbir, (invocation d’ouverture dans la première), refuge et basmala, al-Fatiha, un passage du Coran (dans les deux premières), inclinaison, se relever et se tenir droit, prosternation, assise, seconde prosternation, puis se lever pour la suivante ou s’asseoir pour le tashahhud.",
  ],
  "«مفتاح الصلاة الطهور، وتحريمها التكبير، وتحليلها التسليم»": [
    "“The key to prayer is purification; its takbir makes other acts forbidden and its tasleem makes them lawful again.”",
    "«La llave de la oración es la purificación; el takbir prohíbe lo ajeno a ella y el taslim lo permite de nuevo».",
    "« La clé de la prière est la purification ; son takbir interdit ce qui lui est étranger et son taslim le rend de nouveau licite. »",
  ],
  "رواه أبو داود والترمذي وابن ماجه": [
    "Narrated by Abu Dawud, al-Tirmidhi and Ibn Majah",
    "Transmitido por Abu Dawud, at-Tirmidhi e Ibn Mayah",
    "Rapporté par Abou Dawoud, at-Tirmidhi et Ibn Majah",
  ],
  "عدد الركعات": [
    "Number of rak‘ahs",
    "Número de rak‘as",
    "Nombre de rak‘as",
  ],
  "القراءة": [
    "Recitation",
    "Recitación",
    "Récitation",
  ],
  "جهرية في الركعتين": [
    "Aloud in both rak‘ahs",
    "En voz alta en las dos rak‘as",
    "À voix haute dans les deux rak‘as",
  ],
  "الوقت": [
    "Time",
    "Tiempo",
    "Temps",
  ],
  "من طلوع الفجر الصادق إلى طلوع الشمس.": [
    "From true dawn until sunrise.",
    "Desde el alba verdadera hasta la salida del sol.",
    "De l’aube véritable au lever du soleil.",
  ],
  "السنة الراتبة": [
    "Regular sunnah prayer",
    "Sunna regular",
    "Sunna régulière",
  ],
  "ركعتان قبلها (سنة الفجر)، وهي آكد الرواتب.": [
    "Two rak‘ahs before it (the sunnah of Fajr), the most emphasised of the regular sunnahs.",
    "Dos rak‘as antes (la sunna del Fayr), la más recomendada de las regulares.",
    "Deux rak‘as avant (la sunna du Fajr), la plus appuyée des sunnas régulières.",
  ],
  "لا تشهد أول فيها: تشهد واحد بعد الركعة الثانية ثم التسليم.": [
    "There is no first tashahhud: one tashahhud after the second rak‘ah, then the tasleem.",
    "No hay primer tashahhud: uno solo tras la segunda rak‘a y luego el taslim.",
    "Pas de premier tashahhud : un seul après la deuxième rak‘a, puis le taslim.",
  ],
  "«ما من عبد مسلم يصلي لله كل يوم ثنتي عشرة ركعة تطوعًا غير فريضة إلا بنى الله له بيتًا في الجنة»": [
    "“No Muslim servant prays to Allah twelve voluntary rak‘ahs every day, besides the obligatory ones, but Allah builds for him a house in Paradise.”",
    "«Ningún siervo musulmán reza a Allah cada día doce rak‘as voluntarias, aparte de las obligatorias, sin que Allah le construya una casa en el Paraíso».",
    "« Aucun serviteur musulman ne prie pour Allah chaque jour douze rak‘as surérogatoires, en plus des obligatoires, sans qu’Allah lui bâtisse une maison au Paradis. »",
  ],
  "وهي السنن الرواتب.": [
    "These are the regular sunnah prayers.",
    "Son las sunnas regulares.",
    "Ce sont les sunnas régulières.",
  ],
  "رواه مسلم (من حديث أم حبيبة رضي الله عنها)": [
    "Narrated by Muslim (from Umm Habibah, may Allah be pleased with her)",
    "Transmitido por Muslim (de Umm Habiba, que Allah esté complacido con ella)",
    "Rapporté par Muslim (d’après Umm Habiba, qu’Allah l’agrée)",
  ],
  "من أدلة أوقات الصلوات.": [
    "Among the evidence for the prayer times.",
    "Una de las pruebas de los tiempos de la oración.",
    "Parmi les preuves des temps de prière.",
  ],
  "أوقات الصلاة المذكورة هنا على قول الجمهور. ويحسب الموقع المواقيت على جهازك بطريقة الحساب المعتمدة في بلدك (ويمكن تغييرها من الإعدادات)، وقد تختلف بدقائق عن تقويم مسجدك؛ فاعتمد التقويم الرسمي في بلدك عند الاختلاف.": [
    "The times described here follow the majority of scholars. The site calculates them on your device with the method used in your country (you can change it in the settings), and they may differ by minutes from your mosque’s timetable; if they do, follow the official timetable of your country.",
    "Los tiempos descritos siguen a la mayoría de los sabios. El sitio los calcula en tu dispositivo con el método usado en tu país (puedes cambiarlo en los ajustes) y pueden diferir en minutos del horario de tu mezquita; en ese caso, sigue el calendario oficial de tu país.",
    "Les temps décrits ici suivent la majorité des savants. Le site les calcule sur votre appareil avec la méthode de votre pays (modifiable dans les paramètres) ; ils peuvent différer de quelques minutes du calendrier de votre mosquée : suivez alors le calendrier officiel de votre pays.",
  ],
  "سرية": [
    "Silent",
    "En silencio",
    "À voix basse",
  ],
  "من زوال الشمس إلى أن يصير ظل كل شيء مثله (بعد ظل الزوال).": [
    "From when the sun passes its zenith until an object’s shadow equals its length (beyond its shadow at noon).",
    "Desde que el sol pasa el cenit hasta que la sombra de un objeto iguala su longitud (además de la sombra del mediodía).",
    "Du passage du soleil au zénith jusqu’à ce que l’ombre d’un objet égale sa longueur (en plus de son ombre à midi).",
  ],
  "أربع ركعات قبلها (بتسليمتين) وركعتان بعدها.": [
    "Four rak‘ahs before it (with two salams) and two after.",
    "Cuatro rak‘as antes (con dos salam) y dos después.",
    "Quatre rak‘as avant (avec deux salams) et deux après.",
  ],
  "تشهد أول بعد الركعة الثانية، ثم يقوم للثالثة والرابعة ويقرأ فيهما الفاتحة فقط، ثم التشهد الأخير متوركًا.": [
    "A first tashahhud after the second rak‘ah, then one stands for the third and fourth, reciting only al-Fatihah, then the final tashahhud in tawarruk.",
    "Primer tashahhud tras la segunda rak‘a; luego se levanta para la tercera y la cuarta recitando solo al-Fatiha, y el último tashahhud en tawarruk.",
    "Un premier tashahhud après la deuxième rak‘a, puis on se lève pour la troisième et la quatrième avec al-Fatiha seule, puis le dernier tashahhud en tawarruk.",
  ],
  "من خروج وقت الظهر إلى اصفرار الشمس (وقت الاختيار)، ووقت الضرورة إلى غروبها.": [
    "From the end of Dhuhr’s time until the sun turns yellow (the preferred time); in necessity, until sunset.",
    "Desde el fin del tiempo del Duhr hasta que el sol amarillea (tiempo preferente); en caso de necesidad, hasta la puesta.",
    "De la fin du temps du Dhuhr jusqu’au jaunissement du soleil (temps de choix) ; en cas de nécessité, jusqu’au coucher.",
  ],
  "ليس لها سنة راتبة.": [
    "It has no regular sunnah.",
    "No tiene sunna regular.",
    "Elle n’a pas de sunna régulière.",
  ],
  "مثل الظهر في صفتها: تشهدان، والقراءة في الأخيرتين بالفاتحة.": [
    "Like Dhuhr: two tashahhuds, and al-Fatihah alone in the last two rak‘ahs.",
    "Como el Duhr: dos tashahhud y solo al-Fatiha en las dos últimas.",
    "Comme le Dhuhr : deux tashahhuds, et al-Fatiha seule dans les deux dernières.",
  ],
  "جهرية في الأوليين، سرية في الثالثة": [
    "Aloud in the first two, silent in the third",
    "En voz alta en las dos primeras, en silencio en la tercera",
    "À voix haute dans les deux premières, à voix basse dans la troisième",
  ],
  "من غروب الشمس إلى مغيب الشفق الأحمر.": [
    "From sunset until the red twilight disappears.",
    "Desde la puesta del sol hasta que desaparece el crepúsculo rojo.",
    "Du coucher du soleil jusqu’à la disparition de la lueur rouge.",
  ],
  "ركعتان بعدها.": [
    "Two rak‘ahs after it.",
    "Dos rak‘as después.",
    "Deux rak‘as après.",
  ],
  "تشهد أول بعد الثانية، ثم ركعة ثالثة بالفاتحة، ثم التشهد الأخير متوركًا.": [
    "A first tashahhud after the second, then a third rak‘ah with al-Fatihah, then the final tashahhud in tawarruk.",
    "Primer tashahhud tras la segunda, luego una tercera rak‘a con al-Fatiha y el último tashahhud en tawarruk.",
    "Un premier tashahhud après la deuxième, puis une troisième rak‘a avec al-Fatiha, puis le dernier tashahhud en tawarruk.",
  ],
  "جهرية في الأوليين، سرية في الأخيرتين": [
    "Aloud in the first two, silent in the last two",
    "En voz alta en las dos primeras, en silencio en las dos últimas",
    "À voix haute dans les deux premières, à voix basse dans les deux dernières",
  ],
  "من مغيب الشفق الأحمر إلى منتصف الليل (وقت الاختيار).": [
    "From when the red twilight disappears until the middle of the night (the preferred time).",
    "Desde que desaparece el crepúsculo rojo hasta la mitad de la noche (tiempo preferente).",
    "De la disparition de la lueur rouge jusqu’au milieu de la nuit (temps de choix).",
  ],
  "ركعتان بعدها، ثم صلاة الوتر وهي سنة مؤكدة.": [
    "Two rak‘ahs after it, then the Witr prayer, an emphasised sunnah.",
    "Dos rak‘as después y luego el Witr, sunna muy recomendada.",
    "Deux rak‘as après, puis le Witr, sunna appuyée.",
  ],
  "مثل الظهر في عدد الركعات، مع الجهر في الأوليين.": [
    "Like Dhuhr in the number of rak‘ahs, with recitation aloud in the first two.",
    "Como el Duhr en número de rak‘as, en voz alta en las dos primeras.",
    "Comme le Dhuhr en nombre de rak‘as, à voix haute dans les deux premières.",
  ],
  "«التحيات لله والصلوات والطيبات، السلام عليك أيها النبي ورحمة الله وبركاته، السلام علينا وعلى عباد الله الصالحين، أشهد أن لا إله إلا الله، وأشهد أن محمدًا عبده ورسوله»": [
    "“All greetings, prayers and good things belong to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and that Muhammad is His servant and messenger.”",
    "«Los saludos, las oraciones y las cosas buenas son para Allah. La paz sea contigo, oh Profeta, y la misericordia de Allah y Sus bendiciones. La paz sea con nosotros y con los siervos rectos de Allah. Atestiguo que no hay dios sino Allah y que Muhammad es Su siervo y Mensajero».",
    "« Les salutations, les prières et les bonnes choses sont à Allah. Que la paix soit sur toi, ô Prophète, ainsi que la miséricorde d’Allah et Ses bénédictions. Que la paix soit sur nous et sur les serviteurs vertueux d’Allah. J’atteste qu’il n’y a de dieu qu’Allah et que Muhammad est Son serviteur et Son messager. »",
  ],
  "متفق عليه (تشهد ابن مسعود رضي الله عنه)": [
    "Agreed upon (the tashahhud of Ibn Mas‘ud, may Allah be pleased with him)",
    "Consensuado (el tashahhud de Ibn Mas‘ud, que Allah esté complacido con él)",
    "Unanimement reconnu (le tashahhud d’Ibn Mas‘ud, qu’Allah l’agrée)",
  ],
  "«اللهم صلّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد، اللهم بارك على محمد وعلى آل محمد كما باركت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد»": [
    "“O Allah, send prayers upon Muhammad and the family of Muhammad as You sent prayers upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious.”",
    "«Oh Allah, honra a Muhammad y a la familia de Muhammad como honraste a Ibrahim y a la familia de Ibrahim; Tú eres Digno de alabanza, Glorioso. Oh Allah, bendice a Muhammad y a la familia de Muhammad como bendijiste a Ibrahim y a la familia de Ibrahim; Tú eres Digno de alabanza, Glorioso».",
    "« Ô Allah, prie sur Muhammad et la famille de Muhammad comme Tu as prié sur Ibrahim et la famille d’Ibrahim ; Tu es Digne de louange, Glorieux. Ô Allah, bénis Muhammad et la famille de Muhammad comme Tu as béni Ibrahim et la famille d’Ibrahim ; Tu es Digne de louange, Glorieux. »",
  ],
  "ومن الدعاء قبل السلام: «اللهم إني أعوذ بك من عذاب جهنم، ومن عذاب القبر، ومن فتنة المحيا والممات، ومن شر فتنة المسيح الدجال»": [
    "A supplication before the salam: “O Allah, I seek refuge in You from the punishment of Hell, from the punishment of the grave, from the trial of life and death, and from the evil of the trial of the False Messiah.”",
    "Una súplica antes del salam: «Oh Allah, me refugio en Ti del castigo del Infierno, del castigo de la tumba, de la prueba de la vida y la muerte y del mal de la prueba del Falso Mesías».",
    "Une invocation avant le salam : « Ô Allah, je cherche refuge auprès de Toi contre le châtiment de l’Enfer, le châtiment de la tombe, l’épreuve de la vie et de la mort, et le mal de l’épreuve du Faux Messie. »",
  ],
  "التشهد الأول: يقرأ فيه إلى «عبده ورسوله» ثم يقوم. التشهد الأخير: يزيد الصلاة الإبراهيمية ثم يدعو بما شاء.": [
    "First tashahhud: one recites up to “His servant and messenger”, then stands. Final tashahhud: one adds the Ibrahimi prayer, then supplicates as one wishes.",
    "Primer tashahhud: se recita hasta «Su siervo y Mensajero» y se levanta. Último: se añade la salat ibrahimiyya y se suplica lo que se quiera.",
    "Premier tashahhud : on récite jusqu’à « Son serviteur et Son messager », puis on se lève. Dernier tashahhud : on ajoute la prière ibrahimienne, puis on invoque comme on le souhaite.",
  ],
  "وردت صيغ صحيحة أخرى للتشهد (كتشهد ابن عباس)، وأيّها قال المصلي أجزأه. واختلف العلماء في تحريك السبابة عند الدعاء وفي حكم الصلاة على النبي ﷺ في التشهد الأخير (ركن عند الحنابلة والشافعية، وسنة عند غيرهم).": [
    "There are other authentic wordings (such as that of Ibn ‘Abbas), and any of them suffices. Scholars differ on moving the index finger while supplicating, and on the ruling of sending blessings on the Prophet ﷺ in the final tashahhud (a pillar for the Hanbalis and Shafi‘is, a sunnah for others).",
    "Hay otras fórmulas auténticas (como la de Ibn ‘Abbas) y cualquiera es suficiente. Los sabios difieren sobre mover el índice al suplicar y sobre pedir bendiciones por el Profeta ﷺ en el último tashahhud (pilar para hanbalíes y shafiíes, sunna para otros).",
    "D’autres formules authentiques existent (comme celle d’Ibn ‘Abbas) et chacune suffit. Les savants divergent sur le mouvement de l’index pendant l’invocation et sur la prière sur le Prophète ﷺ au dernier tashahhud (pilier chez les hanbalites et les chaféites, sunna chez d’autres).",
  ],
  "يقول عن يمينه: «السلام عليكم ورحمة الله»، ثم عن يساره كذلك، ملتفتًا بوجهه.": [
    "One says to the right: “Peace be upon you and the mercy of Allah”, then the same to the left, turning the face.",
    "Se dice a la derecha: «La paz sea con vosotros y la misericordia de Allah», y lo mismo a la izquierda, girando el rostro.",
    "On dit à droite : « Que la paix soit sur vous, ainsi que la miséricorde d’Allah », puis de même à gauche, en tournant le visage.",
  ],
  "يرى الحنابلة التسليمتين ركنًا في الفريضة، ويرى المالكية والشافعية أن الركن تسليمة واحدة والثانية سنة، ويرى الحنفية الخروج من الصلاة بلفظ السلام واجبًا.": [
    "The Hanbalis count both salams as a pillar in obligatory prayers; the Malikis and Shafi‘is count one as a pillar and the second as a sunnah; the Hanafis count ending the prayer with the word “salam” as a wajib.",
    "Los hanbalíes consideran pilar los dos salam en la oración obligatoria; los malikíes y shafiíes, uno pilar y el segundo sunna; los hanafíes consideran wajib terminar con la palabra «salam».",
    "Les hanbalites comptent les deux salams comme pilier dans la prière obligatoire ; les malékites et les chaféites, un seul, le second étant sunna ; les hanafites considèrent comme wajib de terminer par le mot « salam ».",
  ],
  "ترك الطمأنينة والإسراع في الركوع والسجود (وهي ركن).": [
    "Rushing the bowing and prostration without stillness (which is a pillar).",
    "Apresurar la inclinación y la postración sin calma (que es un pilar).",
    "Se presser dans l’inclinaison et la prosternation sans quiétude (qui est un pilier).",
  ],
  "مسابقة الإمام أو موافقته في الحركات؛ والمشروع متابعته بعدها مباشرة.": [
    "Going ahead of the imam or moving together with him; one should follow him immediately after.",
    "Adelantarse al imam o moverse a la vez que él; lo correcto es seguirlo inmediatamente después.",
    "Devancer l’imam ou bouger en même temps que lui ; il faut le suivre juste après.",
  ],
  "التلفظ بالنية (لم يثبت ذلك عن النبي ﷺ في الصلاة، ومحلها القلب).": [
    "Saying the intention aloud (this is not established from the Prophet ﷺ in prayer; its place is the heart).",
    "Pronunciar la intención (no está probado del Profeta ﷺ en la oración; su lugar es el corazón).",
    "Prononcer l’intention (cela n’est pas établi du Prophète ﷺ dans la prière ; sa place est le cœur).",
  ],
  "رفع البصر إلى السماء أثناء الصلاة.": [
    "Raising the eyes to the sky during the prayer.",
    "Levantar la vista al cielo durante la oración.",
    "Lever les yeux au ciel pendant la prière.",
  ],
  "عدم تمكين الجبهة والأنف من الأرض في السجود، أو رفع القدمين.": [
    "Not placing the forehead and nose firmly on the ground in prostration, or lifting the feet.",
    "No apoyar bien la frente y la nariz en el suelo en la postración, o levantar los pies.",
    "Ne pas poser fermement le front et le nez au sol en se prosternant, ou lever les pieds.",
  ],
  "افتراش الذراعين على الأرض في السجود كالسَّبُع.": [
    "Spreading the forearms on the ground in prostration, as beasts do.",
    "Extender los antebrazos en el suelo en la postración, como las fieras.",
    "Étaler les avant-bras au sol en se prosternant, comme les fauves.",
  ],
  "كثرة الحركة والعبث بالثياب أو الهاتف لغير حاجة.": [
    "Moving too much, or playing with clothes or the phone without need.",
    "Moverse demasiado o jugar con la ropa o el teléfono sin necesidad.",
    "Trop bouger, ou jouer avec ses vêtements ou son téléphone sans besoin.",
  ],
  "المرور بين يدي المصلي.": [
    "Passing in front of someone who is praying.",
    "Pasar por delante de quien está rezando.",
    "Passer devant quelqu’un qui prie.",
  ],
  "قراءة الفاتحة بسرعة تُخل بحروفها، أو تحريك الشفتين دون إخراج الحروف في الصلاة السرية.": [
    "Reciting al-Fatihah so fast that letters are lost, or moving the lips without pronouncing the letters in silent prayers.",
    "Recitar al-Fatiha tan rápido que se pierden letras, o mover los labios sin pronunciarlas en las oraciones silenciosas.",
    "Réciter al-Fatiha si vite que des lettres se perdent, ou remuer les lèvres sans prononcer les lettres dans les prières silencieuses.",
  ],
  "«ما بال أقوام يرفعون أبصارهم إلى السماء في صلاتهم!» فاشتد قوله في ذلك حتى قال: «لينتهُنّ عن ذلك أو لتُخطفنّ أبصارهم»": [
    "“What is the matter with people who raise their eyes to the sky in their prayer?” He spoke sternly about it, until he said: “Let them stop doing that, or their sight will be snatched away.”",
    "«¿Qué les pasa a quienes levantan la vista al cielo en su oración?». Fue severo en ello hasta decir: «Que dejen de hacerlo o se les arrebatará la vista».",
    "« Qu’ont donc ces gens à lever les yeux au ciel dans leur prière ? » Il fut sévère à ce sujet, jusqu’à dire : « Qu’ils cessent, ou leur vue leur sera ravie. »",
  ],
  "حديث «المسيء صلاته» حين قال له النبي ﷺ: «ارجع فصلّ فإنك لم تصلّ»، ثم علّمه الطمأنينة": [
    "The hadith of the man who prayed badly, when the Prophet ﷺ told him: “Go back and pray, for you have not prayed”, then taught him stillness.",
    "El hadiz de quien rezaba mal, cuando el Profeta ﷺ le dijo: «Vuelve y reza, pues no has rezado», y luego le enseñó la calma.",
    "Le hadith de celui qui priait mal, quand le Prophète ﷺ lui dit : « Retourne prier, car tu n’as pas prié », puis lui enseigna la quiétude.",
  ],
  "الخشوع روح الصلاة.": [
    "Humility is the soul of prayer.",
    "El recogimiento es el alma de la oración.",
    "Le recueillement est l’âme de la prière.",
  ],
  "سجود السهو سجدتان يسجدهما المصلي لجبر خلل وقع في صلاته سهوًا. وأسبابه ثلاثة: الزيادة، والنقص، والشك.": [
    "The prostration of forgetfulness is two prostrations that repair a slip in the prayer. It has three causes: adding, omitting, and doubt.",
    "La postración del olvido son dos postraciones que reparan un descuido en la oración. Tiene tres causas: añadir, omitir y dudar.",
    "La prosternation de l’oubli consiste en deux prosternations qui réparent une inattention. Elle a trois causes : l’ajout, l’omission et le doute.",
  ],
  "النقص: كمن ترك التشهد الأول سهوًا ← يسجد قبل السلام.": [
    "Omission, such as forgetting the first tashahhud: prostrate before the salam.",
    "Omisión, como olvidar el primer tashahhud: se postra antes del salam.",
    "Omission, comme oublier le premier tashahhud : on se prosterne avant le salam.",
  ],
  "الزيادة: كمن زاد ركعة أو ركوعًا سهوًا، أو سلّم قبل تمام الصلاة ثم أتمّها ← يسجد بعد السلام.": [
    "Addition, such as an extra rak‘ah or bowing by mistake, or giving the salam before the end and then completing the prayer: prostrate after the salam.",
    "Añadido, como una rak‘a o inclinación de más por descuido, o dar el salam antes de terminar y luego completar: se postra después del salam.",
    "Ajout, comme une rak‘a ou une inclinaison en trop par inattention, ou le salam avant la fin suivi du complément : on se prosterne après le salam.",
  ],
  "الشك مع ترجيح أحد الأمرين: يعمل بما ترجح عنده ← ويسجد بعد السلام.": [
    "Doubt where one possibility seems more likely: act on it, and prostrate after the salam.",
    "Duda en la que una opción parece más probable: se actúa según ella y se postra después del salam.",
    "Doute où une possibilité paraît plus probable : on s’y tient et on se prosterne après le salam.",
  ],
  "الشك بلا ترجيح: يبني على الأقل (اليقين) ← ويسجد قبل السلام.": [
    "Doubt with nothing more likely: build on the lower number (what is certain), and prostrate before the salam.",
    "Duda sin nada más probable: se toma el número menor (lo seguro) y se postra antes del salam.",
    "Doute sans préférence : on retient le plus petit nombre (la certitude) et on se prosterne avant le salam.",
  ],
  "هذا التفصيل هو ما قرره الشيخ ابن عثيمين في رسالته في سجود السهو، جمعًا بين الأحاديث الواردة.": [
    "These details are as Sheikh Ibn Uthaymeen set them out in his treatise on the prostration of forgetfulness, reconciling the hadiths on the subject.",
    "Estos detalles son los que expuso el sheij Ibn Uthaymin en su tratado sobre la postración del olvido, conciliando los hadices.",
    "Ces détails sont ceux que Cheikh Ibn Uthaymin a exposés dans son traité sur la prosternation de l’oubli, en conciliant les hadiths.",
  ],
  "«إذا شكّ أحدكم في صلاته فلم يدرِ كم صلى ثلاثًا أم أربعًا، فليطرح الشك وليبنِ على ما استيقن، ثم يسجد سجدتين قبل أن يسلم»": [
    "“If one of you doubts in his prayer and does not know whether he has prayed three or four, let him cast doubt aside and build on what he is sure of, then make two prostrations before giving the salam.”",
    "«Si alguno de vosotros duda en su oración y no sabe si ha rezado tres o cuatro, que deseche la duda y se base en lo que es seguro, y luego haga dos postraciones antes del salam».",
    "« Si l’un de vous doute dans sa prière et ne sait s’il en a prié trois ou quatre, qu’il écarte le doute et s’appuie sur ce dont il est sûr, puis qu’il fasse deux prosternations avant le salam. »",
  ],
  "للمذاهب أقوال أخرى في موضع سجود السهو: فالحنفية يجعلونه بعد السلام مطلقًا، والشافعية قبله مطلقًا، والمالكية قبله للنقص وبعده للزيادة. والأمر في الموضع واسع عند كثير من العلماء، والمهم ألا يُترك ما وجب منه.": [
    "The schools hold other views on its place: the Hanafis always after the salam, the Shafi‘is always before it, and the Malikis before it for an omission and after it for an addition. Many scholars see flexibility in the place; what matters is not to leave out what is obligatory.",
    "Las escuelas tienen otras opiniones sobre su lugar: los hanafíes siempre después del salam; los shafiíes siempre antes; los malikíes antes por omisión y después por añadido. Muchos sabios ven flexibilidad en ello; lo importante es no dejar lo obligatorio.",
    "Les écoles ont d’autres avis sur son moment : les hanafites toujours après le salam, les chaféites toujours avant, les malékites avant pour une omission et après pour un ajout. Beaucoup de savants y voient de la souplesse ; l’important est de ne pas délaisser ce qui est obligatoire.",
  ],
  "دليل القصر.": [
    "Evidence for shortening the prayer.",
    "Prueba de acortar la oración.",
    "Preuve du raccourcissement de la prière.",
  ],
  "«فُرضت الصلاة ركعتين ركعتين، فأُقرّت صلاة السفر وأُتمّت صلاة الحضر»": [
    "“Prayer was first prescribed as two rak‘ahs at a time; it was then kept so when travelling and completed when resident.”",
    "«La oración se prescribió de dos en dos rak‘as; se mantuvo así en el viaje y se completó en la residencia».",
    "« La prière fut prescrite par deux rak‘as ; elle fut maintenue ainsi en voyage et complétée en résidence. »",
  ],
  "متفق عليه (من حديث عائشة رضي الله عنها)": [
    "Agreed upon (from ‘A’ishah, may Allah be pleased with her)",
    "Consensuado (de ‘Aisha, que Allah esté complacido con ella)",
    "Unanimement reconnu (d’après ‘Aïcha, qu’Allah l’agrée)",
  ],
  "القصر: تُصلّى الظهر والعصر والعشاء ركعتين ركعتين. أما الفجر والمغرب فلا تُقصران.": [
    "Shortening: Dhuhr, Asr and Isha are prayed as two rak‘ahs each. Fajr and Maghrib are not shortened.",
    "Acortar: Duhr, Asr e Isha se rezan con dos rak‘as cada una. Fayr y Magrib no se acortan.",
    "Raccourcir : Dhuhr, Asr et Isha se prient en deux rak‘as chacune. Fajr et Maghrib ne se raccourcissent pas.",
  ],
  "الجمع: يجوز للمسافر جمع الظهر مع العصر، والمغرب مع العشاء، تقديمًا أو تأخيرًا، ولا سيما إذا كان سائرًا.": [
    "Combining: a traveller may combine Dhuhr with Asr, and Maghrib with Isha, at the earlier or the later time, especially while on the move.",
    "Juntar: el viajero puede unir Duhr con Asr y Magrib con Isha, en el tiempo de la primera o de la segunda, sobre todo si está en marcha.",
    "Regrouper : le voyageur peut réunir Dhuhr avec Asr et Maghrib avec Isha, au temps de la première ou de la seconde, surtout s’il est en route.",
  ],
  "إذا صلى المسافر خلف إمام مقيم أتمّ معه.": [
    "A traveller praying behind a resident imam completes the prayer with him.",
    "El viajero que reza tras un imam residente completa la oración con él.",
    "Le voyageur qui prie derrière un imam résident complète la prière avec lui.",
  ],
  "رواتب الصلوات تُترك في السفر إلا سنة الفجر والوتر.": [
    "The regular sunnah prayers are left when travelling, except the sunnah of Fajr and Witr.",
    "Las sunnas regulares se dejan en el viaje, salvo la sunna del Fayr y el Witr.",
    "Les sunnas régulières sont délaissées en voyage, sauf la sunna du Fajr et le Witr.",
  ],
  "اختلف العلماء في مسافة السفر: فالجمهور يحددونها بنحو ثمانين كيلومترًا، ويرى آخرون (منهم شيخ الإسلام ابن تيمية والشيخ ابن عثيمين) أن المرجع إلى ما يعدّه الناس سفرًا. واختلفوا في مدة الإقامة التي ينقطع بها حكم السفر (أربعة أيام عند الجمهور، وأقوال أخرى). واختلفوا كذلك هل القصر واجب أو سنة.": [
    "Scholars differ on the distance: the majority set it at about eighty kilometres; others (among them Ibn Taymiyyah and Sheikh Ibn Uthaymeen) refer to what people consider travel. They differ on how long a stay ends the rulings of travel (four days for the majority, with other views), and on whether shortening is obligatory or a sunnah.",
    "Los sabios difieren en la distancia: la mayoría la fija en unos ochenta kilómetros; otros (como Ibn Taymiyya y el sheij Ibn Uthaymin) se remiten a lo que la gente considera viaje. Difieren también en cuánta estancia pone fin a las normas del viaje (cuatro días para la mayoría) y en si acortar es obligatorio o sunna.",
    "Les savants divergent sur la distance : la majorité la fixe à environ quatre-vingts kilomètres ; d’autres (dont Ibn Taymiyya et Cheikh Ibn Uthaymin) s’en remettent à ce que les gens considèrent comme un voyage. Ils divergent aussi sur la durée de séjour qui met fin aux règles du voyage (quatre jours pour la majorité) et sur le caractère obligatoire ou sunna du raccourcissement.",
  ],
  "من أدلة صلاة الجماعة.": [
    "Among the evidence for congregational prayer.",
    "Una de las pruebas de la oración en comunidad.",
    "Parmi les preuves de la prière en commun.",
  ],
  "«صلاة الجماعة أفضل من صلاة الفذّ بسبع وعشرين درجة»": [
    "“Prayer in congregation is twenty-seven degrees better than prayer alone.”",
    "«La oración en comunidad supera a la oración individual en veintisiete grados».",
    "« La prière en commun surpasse la prière individuelle de vingt-sept degrés. »",
  ],
  "إذا كان المأموم واحدًا وقف عن يمين الإمام.": [
    "If only one person prays with the imam, he stands on the imam’s right.",
    "Si solo reza una persona con el imam, se coloca a su derecha.",
    "Si une seule personne prie avec l’imam, elle se place à sa droite.",
  ],
  "تسوية الصفوف وسد الفرج من تمام الصلاة.": [
    "Straightening the rows and closing the gaps are part of a complete prayer.",
    "Enderezar las filas y cerrar los huecos es parte de una oración completa.",
    "Aligner les rangs et combler les vides font partie d’une prière complète.",
  ],
  "يتابع المأموم إمامه بعد انتقاله مباشرة، ولا يسابقه.": [
    "The follower moves right after the imam and does not go ahead of him.",
    "El que sigue al imam se mueve justo después de él y no se le adelanta.",
    "Celui qui suit l’imam bouge juste après lui et ne le devance pas.",
  ],
  "المسبوق: يدخل مع الإمام على الحال التي هو عليها، ويُدرك الركعة بإدراك الركوع مع الإمام، ثم يقضي ما فاته بعد سلام الإمام.": [
    "A latecomer joins the imam in whatever position he is; the rak‘ah counts if he catches the bowing, and he makes up what he missed after the imam’s salam.",
    "Quien llega tarde se une al imam en la posición en que esté; la rak‘a cuenta si alcanza la inclinación, y completa lo que le falta después del salam del imam.",
    "Le retardataire rejoint l’imam dans la position où il se trouve ; la rak‘a compte s’il atteint l’inclinaison, et il complète ce qu’il a manqué après le salam de l’imam.",
  ],
  "حكم صلاة الجماعة للرجال: واجبة عند الحنابلة (وهو اختيار الشيخ ابن باز والشيخ ابن عثيمين)، وسنة مؤكدة أو فرض كفاية عند غيرهم. وفي قراءة المأموم للفاتحة خلاف مشهور أيضًا.": [
    "The ruling of congregational prayer for men: obligatory for the Hanbalis (the choice of Sheikh Ibn Baz and Sheikh Ibn Uthaymeen); an emphasised sunnah or a communal obligation for others. There is also a well-known difference on the follower reciting al-Fatihah.",
    "La oración en comunidad para los hombres: obligatoria para los hanbalíes (elección de los sheij Ibn Baz e Ibn Uthaymin); sunna muy recomendada u obligación comunitaria para otros. También hay una conocida diferencia sobre si el que sigue al imam recita al-Fatiha.",
    "La prière en commun pour les hommes : obligatoire chez les hanbalites (choix de Cheikh Ibn Baz et Cheikh Ibn Uthaymin) ; sunna appuyée ou obligation collective chez d’autres. Il existe aussi une divergence connue sur la récitation d’al-Fatiha par celui qui suit l’imam.",
  ],
  "يجمع هذا الاختبار أسئلة الدروس السابقة. بعد كل إجابة يظهر الصواب مع شرح مختصر، وتُحفظ نتيجتك على هذا الجهاز.": [
    "This quiz gathers the questions of the previous lessons. After each answer you see the correct one with a short explanation, and your result is saved on this device.",
    "Este cuestionario reúne las preguntas de las lecciones anteriores. Tras cada respuesta verás la correcta con una breve explicación, y tu resultado se guarda en este dispositivo.",
    "Ce quiz réunit les questions des leçons précédentes. Après chaque réponse, la bonne s’affiche avec une courte explication, et votre résultat est enregistré sur cet appareil.",
  ],
  "الاختبار للمراجعة الذاتية فقط، ولا يمنح إجازة أو شهادة شرعية.": [
    "The quiz is for self-review only and gives no religious certificate.",
    "El cuestionario es solo para repasar y no otorga ningún certificado religioso.",
    "Le quiz sert uniquement à réviser et ne délivre aucun certificat religieux.",
  ],
  "حدد وِردًا يوميًا ثابتًا ولو قليلًا (خمس آيات مثلاً)، فالقليل الدائم خير من الكثير المنقطع.": [
    "Set a fixed daily portion, even a small one (five ayahs, for example): a little that lasts is better than a lot that stops.",
    "Fija una porción diaria, aunque sea pequeña (cinco aleyas, por ejemplo): lo poco constante es mejor que lo mucho interrumpido.",
    "Fixez une portion quotidienne, même petite (cinq versets par exemple) : peu mais régulier vaut mieux que beaucoup puis rien.",
  ],
  "اقرأ الآيات من مصحف واحد، واستمع إليها من قارئ متقن قبل حفظها.": [
    "Read from one Mushaf, and listen to a skilled reciter before memorising.",
    "Lee siempre del mismo Mushaf y escucha a un buen recitador antes de memorizar.",
    "Lisez toujours dans le même Mushaf et écoutez un récitateur confirmé avant de mémoriser.",
  ],
  "كرر الآية حتى تحفظها، ثم اربطها بما قبلها قبل الانتقال إلى ما بعدها.": [
    "Repeat the ayah until you know it, then link it to the one before it before moving on.",
    "Repite la aleya hasta saberla y únela a la anterior antes de pasar a la siguiente.",
    "Répétez le verset jusqu’à le savoir, puis reliez-le au précédent avant de continuer.",
  ],
  "سمّع ما حفظت في مختبر التسميع أو على شخص آخر.": [
    "Recite what you have memorised in the recitation lab or to someone else.",
    "Recita lo memorizado en el laboratorio de recitación o ante otra persona.",
    "Récitez ce que vous avez mémorisé dans le laboratoire de récitation ou devant quelqu’un.",
  ],
  "راجع القديم قبل حفظ الجديد؛ فالمراجعة هي التي تثبّت الحفظ.": [
    "Review the old before memorising the new: revision is what makes memorisation last.",
    "Repasa lo antiguo antes de memorizar lo nuevo: el repaso es lo que fija la memoria.",
    "Révisez l’ancien avant d’apprendre du nouveau : c’est la révision qui fixe la mémorisation.",
  ],
  "«أحبّ الأعمال إلى الله أدومها وإن قلّ»": [
    "“The deeds most beloved to Allah are the most constant, even if few.”",
    "«Las obras más amadas por Allah son las más constantes, aunque sean pocas».",
    "« Les œuvres les plus aimées d’Allah sont les plus régulières, même si elles sont peu nombreuses. »",
  ],
  "تيسير القرآن للذكر.": [
    "Making the Quran easy to remember.",
    "La facilidad del Corán para el recuerdo.",
    "La facilité du Coran pour le rappel.",
  ],
  "افتح مختبر الحفظ": [
    "Open the memorisation lab",
    "Abrir el laboratorio de memorización",
    "Ouvrir le laboratoire de mémorisation",
  ],
  "في تبويب «خطتي وتقدمي» داخل مختبر الحفظ، تُجدوَل كل سورة أتممت تسميعها لمراجعتها بعد 1 ثم 3 ثم 7 ثم 14 ثم 30 ثم 60 يومًا. إذا راجعتها دون أخطاء انتقلت إلى المدة التالية، وإن أخطأت عادت خطوة.": [
    "In “My plan & progress” in the memorisation lab, every surah you finish reciting is scheduled for revision after 1, 3, 7, 14, 30 and then 60 days. Without mistakes it moves to the next interval; with mistakes it goes back one step.",
    "En «Mi plan y progreso» del laboratorio, cada sura que terminas de recitar se programa para repasar a los 1, 3, 7, 14, 30 y 60 días. Sin errores pasa al siguiente intervalo; con errores retrocede un paso.",
    "Dans « Mon plan et mes progrès » du laboratoire, chaque sourate récitée est programmée pour révision après 1, 3, 7, 14, 30 puis 60 jours. Sans erreur, elle passe à l’intervalle suivant ; avec des erreurs, elle recule d’un cran.",
  ],
  "«تعاهدوا هذا القرآن، فوالذي نفس محمد بيده لهو أشدّ تفلّتًا من الإبل في عُقُلها»": [
    "“Keep refreshing this Quran, for by the One in whose hand is Muhammad’s soul, it slips away faster than camels from their ropes.”",
    "«Mantened fresco este Corán, pues, por Aquel en cuya mano está el alma de Muhammad, se escapa más rápido que los camellos de sus ataduras».",
    "« Entretenez ce Coran, car, par Celui qui tient l’âme de Muhammad dans Sa main, il s’échappe plus vite que les chameaux de leurs entraves. »",
  ],
  "افتح خطتي وتقدمي": [
    "Open my plan & progress",
    "Abrir mi plan y progreso",
    "Ouvrir mon plan et mes progrès",
  ],
  "التجويد علم يؤخذ بالتلقي والمشافهة من قارئ متقن؛ هذه الدروس تعريف بالقواعد الأساسية على رواية حفص عن عاصم، ولا تغني عن القراءة على معلم.": [
    "Tajweed is learned by listening to and reciting before a skilled reciter. These lessons introduce the basic rules in the narration of Hafs from ‘Asim; they do not replace reciting to a teacher.",
    "El tajwid se aprende escuchando y recitando ante un recitador experto. Estas lecciones presentan las reglas básicas de la lectura de Hafs de ‘Asim; no sustituyen recitar ante un maestro.",
    "Le tajwid s’apprend en écoutant et en récitant devant un maître. Ces leçons présentent les règles de base selon Hafs d’après ‘Asim ; elles ne remplacent pas la récitation devant un enseignant.",
  ],
  "التجويد لغةً: التحسين. واصطلاحًا: إخراج كل حرف من مخرجه وإعطاؤه حقه ومستحقه من الصفات.": [
    "Tajweed literally means “making better”. As a term: pronouncing each letter from its place of articulation and giving it its due qualities.",
    "Tajwid significa literalmente «mejorar». Como término: pronunciar cada letra desde su punto de articulación y darle sus cualidades.",
    "Tajwid signifie littéralement « améliorer ». Comme terme : prononcer chaque lettre depuis son point d’articulation et lui donner ses qualités.",
  ],
  "الأمر بترتيل القرآن.": [
    "The command to recite the Quran with measure.",
    "La orden de recitar el Corán pausadamente.",
    "L’ordre de réciter le Coran posément.",
  ],
  "ومن أهم أبوابه: مخارج الحروف وصفاتها، وأحكام النون الساكنة والتنوين، وأحكام الميم الساكنة، والمدود، والوقف والابتداء.": [
    "Its main chapters: the places and qualities of the letters, the rules of nun sakinah and tanween, the rules of mim sakinah, the elongations, and stopping and starting.",
    "Sus capítulos principales: puntos de articulación y cualidades de las letras, reglas de la nun sakina y el tanwin, reglas de la mim sakina, las prolongaciones, y la pausa y el inicio.",
    "Ses principaux chapitres : points d’articulation et qualités des lettres, règles du noun sakina et du tanwin, règles du mim sakina, les allongements, l’arrêt et la reprise.",
  ],
  "الإظهار الحلقي: إذا جاء بعدها أحد حروف الحلق الستة (ء هـ ع ح غ خ)، مثل: ﴿مَنْ آمَنَ﴾.": [
    "Izhar (clear): when followed by one of the six throat letters (ء هـ ع ح غ خ), as in ﴿مَنْ آمَنَ﴾.",
    "Izhar (claro): si le sigue una de las seis letras de la garganta (ء هـ ع ح غ خ), como en ﴿مَنْ آمَنَ﴾.",
    "Izhar (clair) : suivi d’une des six lettres de la gorge (ء هـ ع ح غ خ), comme dans ﴿مَنْ آمَنَ﴾.",
  ],
  "الإدغام: إذا جاء بعدها أحد حروف «يرملون»؛ بغنة مع (ي ن م و) وبغير غنة مع (ل ر)، مثل: ﴿مِن لَّدُنْهُ﴾. ويُستثنى ما كان في كلمة واحدة مثل «الدنيا».": [
    "Idgham (merging): when followed by a letter of «يرملون»; with ghunnah for (ي ن م و) and without it for (ل ر), as in ﴿مِن لَّدُنْهُ﴾. The exception is when both are in one word, as in «الدنيا».",
    "Idgham (fusión): si le sigue una letra de «يرملون»; con gunna en (ي ن م و) y sin ella en (ل ر), como en ﴿مِن لَّدُنْهُ﴾. Se exceptúa lo que está en una sola palabra, como «الدنيا».",
    "Idgham (fusion) : suivi d’une lettre de « يرملون » ; avec ghunna pour (ي ن م و), sans pour (ل ر), comme dans ﴿مِن لَّدُنْهُ﴾. Exception : dans un même mot, comme « الدنيا ».",
  ],
  "الإقلاب: إذا جاء بعدها حرف الباء، تُقلب ميمًا مخفاة بغنة، مثل: ﴿مِن بَعْدِ﴾.": [
    "Iqlab (conversion): when followed by ba’, it becomes a hidden mim with ghunnah, as in ﴿مِن بَعْدِ﴾.",
    "Iqlab (conversión): si le sigue la ba’, se convierte en una mim oculta con gunna, como en ﴿مِن بَعْدِ﴾.",
    "Iqlab (conversion) : suivi du ba’, il devient un mim caché avec ghunna, comme dans ﴿مِن بَعْدِ﴾.",
  ],
  "الإخفاء الحقيقي: مع بقية الحروف الخمسة عشر، مثل: ﴿مِن قَبْلِ﴾.": [
    "Ikhfa’ (hiding): with the remaining fifteen letters, as in ﴿مِن قَبْلِ﴾.",
    "Ijfa’ (ocultación): con las quince letras restantes, como en ﴿مِن قَبْلِ﴾.",
    "Ikhfa’ (dissimulation) : avec les quinze lettres restantes, comme dans ﴿مِن قَبْلِ﴾.",
  ],
  "الإخفاء الشفوي: إذا جاء بعدها الباء، مثل: ﴿تَرْمِيهِم بِحِجَارَةٍ﴾.": [
    "Labial ikhfa’: when followed by ba’, as in ﴿تَرْمِيهِم بِحِجَارَةٍ﴾.",
    "Ijfa’ labial: si le sigue la ba’, como en ﴿تَرْمِيهِم بِحِجَارَةٍ﴾.",
    "Ikhfa’ labial : suivi du ba’, comme dans ﴿تَرْمِيهِم بِحِجَارَةٍ﴾.",
  ],
  "إدغام المثلين الصغير: إذا جاء بعدها ميم، مثل: ﴿لَهُم مَّا﴾.": [
    "Merging of two alike: when followed by mim, as in ﴿لَهُم مَّا﴾.",
    "Fusión de dos iguales: si le sigue mim, como en ﴿لَهُم مَّا﴾.",
    "Fusion de deux semblables : suivi d’un mim, comme dans ﴿لَهُم مَّا﴾.",
  ],
  "الإظهار الشفوي: مع بقية الحروف، وهو أشدّ إذا جاء بعدها الواو أو الفاء.": [
    "Labial izhar: with the remaining letters, and most clearly before waw or fa’.",
    "Izhar labial: con las demás letras, y con más claridad ante waw o fa’.",
    "Izhar labial : avec les autres lettres, et plus nettement devant waw ou fa’.",
  ],
  "المد الطبيعي: حرف مد لا يأتي بعده همز ولا سكون، ويُمد حركتين.": [
    "Natural madd: a madd letter not followed by hamzah or sukun; lengthened two counts.",
    "Madd natural: letra de prolongación no seguida de hamza ni sukun; se alarga dos tiempos.",
    "Madd naturel : lettre d’allongement non suivie de hamza ni de soukoun ; allongée de deux temps.",
  ],
  "المد المتصل: حرف مد بعده همز في كلمة واحدة، مثل ﴿جَاءَ﴾، ويُمد أربع أو خمس حركات (لحفص من طريق الشاطبية).": [
    "Connected madd: a madd letter followed by hamzah in the same word, as in ﴿جَاءَ﴾; four or five counts (Hafs by way of al-Shatibiyyah).",
    "Madd conectado: letra de prolongación seguida de hamza en la misma palabra, como ﴿جَاءَ﴾; cuatro o cinco tiempos (Hafs por la vía de ash-Shatibiyya).",
    "Madd lié : lettre d’allongement suivie de hamza dans le même mot, comme ﴿جَاءَ﴾ ; quatre ou cinq temps (Hafs par la voie d’ach-Chatibiyya).",
  ],
  "المد المنفصل: حرف مد في آخر كلمة وهمز في أول التي بعدها، مثل ﴿بِمَا أُنزِلَ﴾، ويُمد أربع أو خمس حركات (لحفص من طريق الشاطبية).": [
    "Separate madd: a madd letter at the end of a word and hamzah at the start of the next, as in ﴿بِمَا أُنزِلَ﴾; four or five counts (Hafs by way of al-Shatibiyyah).",
    "Madd separado: letra de prolongación al final de una palabra y hamza al inicio de la siguiente, como ﴿بِمَا أُنزِلَ﴾; cuatro o cinco tiempos (Hafs por la vía de ash-Shatibiyya).",
    "Madd séparé : lettre d’allongement en fin de mot et hamza au début du suivant, comme ﴿بِمَا أُنزِلَ﴾ ; quatre ou cinq temps (Hafs par la voie d’ach-Chatibiyya).",
  ],
  "المد اللازم: حرف مد بعده سكون أصلي، مثل ﴿الضَّالِّينَ﴾، ويُمد ست حركات.": [
    "Necessary madd: a madd letter followed by an original sukun, as in ﴿الضَّالِّينَ﴾; six counts.",
    "Madd necesario: letra de prolongación seguida de un sukun original, como ﴿الضَّالِّينَ﴾; seis tiempos.",
    "Madd nécessaire : lettre d’allongement suivie d’un soukoun d’origine, comme ﴿الضَّالِّينَ﴾ ; six temps.",
  ],
  "«بُني الإسلام على خمس: شهادة أن لا إله إلا الله وأن محمدًا رسول الله، وإقام الصلاة، وإيتاء الزكاة، والحج، وصوم رمضان»": [
    "“Islam is built on five: the testimony that there is no god but Allah and that Muhammad is the Messenger of Allah, establishing prayer, giving zakah, the Hajj, and fasting Ramadan.”",
    "«El islam se edifica sobre cinco: el testimonio de que no hay dios sino Allah y que Muhammad es el Mensajero de Allah, establecer la oración, dar el zakat, la peregrinación y el ayuno de Ramadán».",
    "« L’islam est bâti sur cinq : l’attestation qu’il n’y a de dieu qu’Allah et que Muhammad est le Messager d’Allah, l’accomplissement de la prière, l’acquittement de la zakat, le Hajj et le jeûne de Ramadan. »",
  ],
  "الشهادتان.": [
    "The two testimonies.",
    "Los dos testimonios.",
    "Les deux attestations.",
  ],
  "إقام الصلاة.": [
    "Establishing prayer.",
    "Establecer la oración.",
    "Accomplir la prière.",
  ],
  "إيتاء الزكاة.": [
    "Giving zakah.",
    "Dar el zakat.",
    "S’acquitter de la zakat.",
  ],
  "صوم رمضان.": [
    "Fasting Ramadan.",
    "Ayunar en Ramadán.",
    "Jeûner le Ramadan.",
  ],
  "حج البيت لمن استطاع إليه سبيلًا.": [
    "Pilgrimage to the House for whoever is able.",
    "La peregrinación a la Casa para quien pueda.",
    "Le pèlerinage à la Maison pour qui en a les moyens.",
  ],
  "دليل الحج لمن استطاع.": [
    "Evidence for the Hajj for whoever is able.",
    "Prueba del Hayy para quien pueda.",
    "Preuve du Hajj pour qui en a les moyens.",
  ],
  "في حديث جبريل عليه السلام: «أن تؤمن بالله، وملائكته، وكتبه، ورسله، واليوم الآخر، وتؤمن بالقدر خيره وشره»": [
    "In the hadith of Jibril, peace be upon him: “To believe in Allah, His angels, His books, His messengers and the Last Day, and to believe in the decree, its good and its bad.”",
    "En el hadiz de Yibril, la paz sea con él: «Que creas en Allah, Sus ángeles, Sus libros, Sus mensajeros y el Último Día, y que creas en el decreto, en su bien y su mal».",
    "Dans le hadith de Jibril, paix sur lui : « Que tu croies en Allah, en Ses anges, en Ses livres, en Ses messagers et au Jour dernier, et que tu croies au destin, dans son bien et son mal. »",
  ],
  "من أدلة أركان الإيمان.": [
    "Among the evidence for the pillars of faith.",
    "Una de las pruebas de los pilares de la fe.",
    "Parmi les preuves des piliers de la foi.",
  ],
  "الأمر بكثرة الذكر.": [
    "The command to remember Allah often.",
    "La orden de recordar mucho a Allah.",
    "L’ordre d’évoquer Allah abondamment.",
  ],
  "تجد أذكار الصباح والمساء والنوم وبعد الصلاة في «حصن المسلم» داخل الموقع، مع عدّاد لكل ذكر. وعند إتمام أذكار الصباح أو المساء تُعلَّم تلقائيًا في وردك اليومي.": [
    "You will find the adhkar of the morning, the evening, sleep and after prayer in “Hisn al-Muslim” on this site, with a counter for each. When you finish the morning or evening adhkar, they are ticked in your daily wird.",
    "Encontrarás los adhkar de la mañana, la tarde, el sueño y tras la oración en «Hisn al-Muslim» de este sitio, con un contador para cada uno. Al terminar los de la mañana o la tarde se marcan en tu wird diario.",
    "Vous trouverez les adhkar du matin, du soir, du sommeil et d’après la prière dans « Hisn al-Muslim » sur ce site, avec un compteur pour chacun. Une fois ceux du matin ou du soir terminés, ils sont cochés dans votre wird du jour.",
  ],
  "افتح حصن المسلم": [
    "Open Hisn al-Muslim",
    "Abrir Hisn al-Muslim",
    "Ouvrir Hisn al-Muslim",
  ],
  "حدد هدفًا يوميًا لعدد الآيات من «الإعدادات»، وتابع تقدمك في لوحة «رحلتي اليومية». تُحسب الآية مقروءة عندما تظهر على شاشتك في وضع القراءة.": [
    "Set a daily goal of ayahs in “Settings” and follow your progress in “My daily journey”. An ayah counts as read when it is shown on your screen in reading mode.",
    "Fija una meta diaria de aleyas en «Ajustes» y sigue tu progreso en «Mi recorrido diario». Una aleya cuenta como leída cuando aparece en pantalla en el modo de lectura.",
    "Fixez un objectif quotidien de versets dans « Paramètres » et suivez vos progrès dans « Mon parcours quotidien ». Un verset compte comme lu lorsqu’il s’affiche à l’écran en mode lecture.",
  ],
  "فاقرءوا ما تيسر من القرآن.": [
    "“So recite what is easy of the Quran.”",
    "«Recitad, pues, lo que os sea fácil del Corán».",
    "« Récitez donc ce qui vous est aisé du Coran. »",
  ],
  "افتح الإعدادات": [
    "Open the settings",
    "Abrir los ajustes",
    "Ouvrir les paramètres",
  ],
  "التقسيم إلى شروط وأركان وواجبات وسنن هنا على المذهب الحنبلي، وهو ما شرحه الشيخ محمد بن صالح العثيمين رحمه الله في «الشرح الممتع على زاد المستقنع». وللمذاهب الأخرى تقسيمات مختلفة في بعض المسائل، ونذكر أهمها في موضعه.": [
    "The division into conditions, pillars, obligations and sunnahs here follows the Hanbali school, as explained by Sheikh Muhammad ibn Salih al-Uthaymeen, may Allah have mercy on him, in “al-Sharh al-Mumti‘ ‘ala Zad al-Mustaqni‘”. Other schools classify some matters differently; the main differences are mentioned in their place.",
    "La división en condiciones, pilares, obligaciones y sunnas sigue aquí la escuela hanbalí, según la explicó el sheij Muhammad ibn Salih al-Uthaymin, que Allah tenga misericordia de él, en «ash-Sharh al-Mumti‘ ‘ala Zad al-Mustaqni‘». Otras escuelas clasifican algunas cuestiones de otro modo; las diferencias principales se mencionan en su lugar.",
    "La division en conditions, piliers, obligations et sunnas suit ici l’école hanbalite, telle que l’a expliquée Cheikh Muhammad ibn Salih al-Uthaymin, qu’Allah lui fasse miséricorde, dans « ach-Charh al-Moumti‘ ‘ala Zad al-Moustaqni‘ ». D’autres écoles classent certaines questions autrement ; les principales différences sont mentionnées à leur place.",
  ],
};

/** Meanings of the adhkar (data/adhkar.js). */
export const DHIKR_MEANING = {
  "﴿قُلْ هُوَ اللَّهُ أَحَدٌ...﴾، ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ...﴾، ﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ...﴾": [
    "Surahs al-Ikhlas, al-Falaq and an-Nas: “Say: He is Allah, One…”, “Say: I seek refuge in the Lord of daybreak…”, “Say: I seek refuge in the Lord of mankind…”",
    "Las suras al-Ijlas, al-Falaq y an-Nas: «Di: Él es Allah, Uno…», «Di: Me refugio en el Señor del alba…», «Di: Me refugio en el Señor de los hombres…»",
    "Les sourates al-Ikhlas, al-Falaq et an-Nas : « Dis : Il est Allah, Unique… », « Dis : Je cherche refuge auprès du Seigneur de l’aube… », « Dis : Je cherche refuge auprès du Seigneur des hommes… »",
  ],
  "اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.": [
    "O Allah, You are my Lord; there is no god but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.",
    "Oh Allah, Tú eres mi Señor; no hay dios sino Tú. Me creaste y soy Tu siervo, y mantengo Tu pacto y Tu promesa cuanto puedo. Me refugio en Ti del mal que he hecho. Reconozco Tu favor sobre mí y reconozco mi falta; perdóname, pues nadie perdona las faltas sino Tú.",
    "Ô Allah, Tu es mon Seigneur ; il n’y a de dieu que Toi. Tu m’as créé et je suis Ton serviteur, et je tiens Ton pacte et Ta promesse autant que je peux. Je cherche refuge auprès de Toi contre le mal que j’ai fait. Je reconnais Ton bienfait envers moi et je reconnais mon péché ; pardonne-moi, car nul ne pardonne les péchés sauf Toi.",
  ],
  "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ.": [
    "In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.",
    "En el nombre de Allah, con cuyo nombre nada en la tierra ni en el cielo puede dañar; Él es Quien todo lo oye, Quien todo lo sabe.",
    "Au nom d’Allah, avec le nom duquel rien ne peut nuire sur la terre ni au ciel ; Il est l’Audient, l’Omniscient.",
  ],
  "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ.": [
    "O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. There is no god but You.",
    "Oh Allah, da salud a mi cuerpo. Oh Allah, da salud a mi oído. Oh Allah, da salud a mi vista. No hay dios sino Tú.",
    "Ô Allah, accorde la santé à mon corps. Ô Allah, accorde la santé à mon ouïe. Ô Allah, accorde la santé à ma vue. Il n’y a de dieu que Toi.",
  ],
  "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ...": [
    "We have entered the morning and all dominion belongs to Allah; praise be to Allah. There is no god but Allah alone, without partner; His is the dominion and His is the praise, and He has power over all things…",
    "Hemos llegado a la mañana y el dominio pertenece a Allah; alabado sea Allah. No hay dios sino Allah, Único, sin asociado; Suyo es el dominio y Suya la alabanza, y tiene poder sobre todo…",
    "Nous voici au matin et la royauté appartient à Allah ; louange à Allah. Il n’y a de dieu qu’Allah, Seul, sans associé ; à Lui la royauté, à Lui la louange, et Il est capable de toute chose…",
  ],
  "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.": [
    "There is no god but Allah alone, without partner; His is the dominion and His is the praise, and He has power over all things.",
    "No hay dios sino Allah, Único, sin asociado; Suyo es el dominio y Suya la alabanza, y tiene poder sobre todo.",
    "Il n’y a de dieu qu’Allah, Seul, sans associé ; à Lui la royauté, à Lui la louange, et Il est capable de toute chose.",
  ],
  "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ": [
    "Glory and praise be to Allah.",
    "Gloria y alabanza a Allah.",
    "Gloire et louange à Allah.",
  ],
  "اللَّهُمَّ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَشَرِّ الشَّيْطَانِ وَشِرْكِهِ.": [
    "O Allah, Creator of the heavens and the earth, Knower of the unseen and the seen, Lord and Master of all things, I bear witness that there is no god but You. I seek refuge in You from the evil of my soul and from the evil of Satan and his call to associate others with You.",
    "Oh Allah, Creador de los cielos y la tierra, Conocedor de lo oculto y lo manifiesto, Señor y Dueño de todo, atestiguo que no hay dios sino Tú. Me refugio en Ti del mal de mi alma y del mal de Satán y su incitación a asociarte otros.",
    "Ô Allah, Créateur des cieux et de la terre, Connaisseur de l’invisible et du visible, Seigneur et Maître de toute chose, j’atteste qu’il n’y a de dieu que Toi. Je cherche refuge auprès de Toi contre le mal de mon âme et contre le mal de Satan et son appel à T’associer d’autres.",
  ],
  "اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ... فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.": [
    "O Allah, You are my Lord; there is no god but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done… so forgive me, for none forgives sins but You.",
    "Oh Allah, Tú eres mi Señor; no hay dios sino Tú. Me creaste y soy Tu siervo, y mantengo Tu pacto y Tu promesa cuanto puedo. Me refugio en Ti del mal que he hecho… perdóname, pues nadie perdona las faltas sino Tú.",
    "Ô Allah, Tu es mon Seigneur ; il n’y a de dieu que Toi. Tu m’as créé et je suis Ton serviteur, et je tiens Ton pacte et Ta promesse autant que je peux. Je cherche refuge auprès de Toi contre le mal que j’ai fait… pardonne-moi, car nul ne pardonne les péchés sauf Toi.",
  ],
  "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ...": [
    "We have entered the evening and all dominion belongs to Allah; praise be to Allah. There is no god but Allah alone, without partner; His is the dominion and His is the praise, and He has power over all things…",
    "Hemos llegado a la tarde y el dominio pertenece a Allah; alabado sea Allah. No hay dios sino Allah, Único, sin asociado; Suyo es el dominio y Suya la alabanza, y tiene poder sobre todo…",
    "Nous voici au soir et la royauté appartient à Allah ; louange à Allah. Il n’y a de dieu qu’Allah, Seul, sans associé ; à Lui la royauté, à Lui la louange, et Il est capable de toute chose…",
  ],
  "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.": [
    "In Your name, O Allah, I die and I live.",
    "En Tu nombre, oh Allah, muero y vivo.",
    "En Ton nom, ô Allah, je meurs et je vis.",
  ],
  "﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...﴾ (آية الكرسي)": [
    "“Allah — there is no god but He, the Ever-Living, the Sustainer of all…” (Ayat al-Kursi)",
    "«Allah, no hay dios sino Él, el Viviente, el Sustentador…» (Ayat al-Kursi)",
    "« Allah, il n’y a de dieu que Lui, le Vivant, Celui qui subsiste par Lui-même… » (Ayat al-Kursi)",
  ],
  "سورة الإخلاص والفلق والناس (مع النفث في اليدين والمسح على الجسد)": [
    "Surahs al-Ikhlas, al-Falaq and an-Nas (blowing lightly into the hands and wiping the body)",
    "Las suras al-Ijlas, al-Falaq y an-Nas (soplando suavemente en las manos y pasándolas por el cuerpo)",
    "Les sourates al-Ikhlas, al-Falaq et an-Nas (en soufflant légèrement dans les mains et en les passant sur le corps)",
  ],
  "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ. (عند الاستيقاظ)": [
    "Praise be to Allah, who gave us life after causing us to die, and to Him is the resurrection. (On waking)",
    "Alabado sea Allah, que nos ha dado la vida tras hacernos morir, y a Él es la resurrección. (Al despertar)",
    "Louange à Allah qui nous a rendu la vie après nous avoir fait mourir, et c’est vers Lui la résurrection. (Au réveil)",
  ],
  "أَسْتَغْفِرُ اللَّهَ.": [
    "I ask Allah for forgiveness.",
    "Pido perdón a Allah.",
    "Je demande pardon à Allah.",
  ],
  "اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.": [
    "O Allah, You are Peace and from You comes peace. Blessed are You, Possessor of majesty and honour.",
    "Oh Allah, Tú eres la Paz y de Ti viene la paz. Bendito seas, Poseedor de la majestad y el honor.",
    "Ô Allah, Tu es la Paix et de Toi vient la paix. Béni sois-Tu, Détenteur de la majesté et de la générosité.",
  ],
  "سُبْحَانَ اللَّهِ": [
    "Glory be to Allah.",
    "Gloria a Allah.",
    "Gloire à Allah.",
  ],
  "الْحَمْدُ لِلَّهِ": [
    "Praise be to Allah.",
    "Alabado sea Allah.",
    "Louange à Allah.",
  ],
  "اللَّهُ أَكْبَرُ": [
    "Allah is the Greatest.",
    "Allah es el más Grande.",
    "Allah est le plus Grand.",
  ],
  "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ. (عند دخول المسجد)": [
    "O Allah, open for me the gates of Your mercy. (On entering the mosque)",
    "Oh Allah, ábreme las puertas de Tu misericordia. (Al entrar en la mezquita)",
    "Ô Allah, ouvre-moi les portes de Ta miséricorde. (En entrant à la mosquée)",
  ],
  "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ. (عند الخروج من المسجد)": [
    "O Allah, I ask You for Your bounty. (On leaving the mosque)",
    "Oh Allah, Te pido de Tu favor. (Al salir de la mezquita)",
    "Ô Allah, je Te demande de Ta grâce. (En sortant de la mosquée)",
  ],
  "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ. (عند دخول الخلاء)": [
    "O Allah, I seek refuge in You from male and female devils. (On entering the toilet)",
    "Oh Allah, me refugio en Ti de los demonios, machos y hembras. (Al entrar en el baño)",
    "Ô Allah, je cherche refuge auprès de Toi contre les démons, mâles et femelles. (En entrant aux toilettes)",
  ],
  "غُفْرَانَكَ. (عند الخروج من الخلاء)": [
    "I ask for Your forgiveness. (On leaving the toilet)",
    "Te pido perdón. (Al salir del baño)",
    "Je Te demande pardon. (En sortant des toilettes)",
  ],
  "بِسْمِ اللَّهِ. (وإن نسي: بِسْمِ اللَّهِ فِي أَوَّلِهِ وَآخِرِهِ) (قبل الأكل)": [
    "In the name of Allah. (If one forgets: In the name of Allah, at its beginning and its end.) (Before eating)",
    "En el nombre de Allah. (Si se olvida: En el nombre de Allah, al principio y al final.) (Antes de comer)",
    "Au nom d’Allah. (En cas d’oubli : Au nom d’Allah, au début et à la fin.) (Avant de manger)",
  ],
  "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا، وَرَزَقَنِيهِ، مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ. (بعد الأكل)": [
    "Praise be to Allah, who fed me this and provided it for me without any power or strength on my part. (After eating)",
    "Alabado sea Allah, que me ha alimentado con esto y me lo ha provisto sin fuerza ni poder de mi parte. (Después de comer)",
    "Louange à Allah qui m’a nourri de ceci et me l’a accordé sans force ni puissance de ma part. (Après avoir mangé)",
  ],
  "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. (عند الخروج من المنزل)": [
    "In the name of Allah; I put my trust in Allah, and there is no power nor strength except by Allah. (On leaving home)",
    "En el nombre de Allah; me encomiendo a Allah, y no hay fuerza ni poder sino en Allah. (Al salir de casa)",
    "Au nom d’Allah ; je m’en remets à Allah, et il n’y a de force ni de puissance qu’en Allah. (En sortant de chez soi)",
  ],
  "بِسْمِ اللَّهِ. (عند دخول المنزل)": [
    "In the name of Allah. (On entering home)",
    "En el nombre de Allah. (Al entrar en casa)",
    "Au nom d’Allah. (En entrant chez soi)",
  ],
  "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ. (عند الكرب)": [
    "O Ever-Living, O Sustainer of all, by Your mercy I seek help: set right all my affairs, and do not leave me to myself for the blink of an eye. (In distress)",
    "Oh Viviente, oh Sustentador, por Tu misericordia pido auxilio: enmienda todos mis asuntos y no me abandones a mí mismo ni un parpadeo. (En la aflicción)",
    "Ô Vivant, ô Toi qui subsistes par Toi-même, par Ta miséricorde j’implore secours : améliore toute ma situation et ne me livre pas à moi-même, fût-ce le temps d’un clin d’œil. (Dans la détresse)",
  ],
  "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ. (الاستعاذة)": [
    "O Allah, I seek refuge in You from worry and grief, from inability and laziness, from cowardice and miserliness, and from the burden of debt and being overpowered by men. (Seeking refuge)",
    "Oh Allah, me refugio en Ti de la preocupación y la tristeza, de la incapacidad y la pereza, de la cobardía y la avaricia, y del peso de la deuda y la opresión de los hombres. (Búsqueda de refugio)",
    "Ô Allah, je cherche refuge auprès de Toi contre le souci et la tristesse, l’incapacité et la paresse, la lâcheté et l’avarice, le poids de la dette et l’oppression des hommes. (Demande de refuge)",
  ],
};

const pick = (table, text, lang) => table[text]?.[LANGS.indexOf(lang)] ?? null;
/** A lesson text in the interface language; the Arabic text itself in Arabic or when no translation exists. */
export const lessonText = (text, lang) => pick(LESSON_TEXT, text, lang) ?? text;
export const lessonTranslation = (text, lang) => pick(LESSON_TEXT, text, lang);
export const dhikrMeaning = (text, lang) => pick(DHIKR_MEANING, text, lang);
