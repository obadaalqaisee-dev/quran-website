// Renders the narrated reels: learning the prayer, and reflecting on creation. English speech, Arabic subtitles.
//
//   node scripts/render_narrated_reels.mjs --lines lines.json          # 1. the texts to speak
//   python3 scripts/narrate_reels.py <model dir> lines.json <dir>      # 2. the speech
//   node scripts/render_narrated_reels.mjs --audio <dir> [--only <name>] [--stills <dir>]
//
// Content follows the site's own reviewed lessons (assets/js/data/prayer-lessons.js, lesson-steps.js) and answers
// (islamic-kb.js). Ayahs are never typed: `ayahs` takes the Arabic and the Sahih International meaning from backend/app/data.
// The synthetic voice reads only English: Arabic words of the prayer are shown (`dhikr`), and the ayahs are not recited by it.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { BASE_CSS, H, REPO, W, arabic, arg, ayahId, ayahText, encode, openStage, readRows, takeStills } from './reel_studio.mjs';

const prayer = (name) => `prayer/${name}`, wudu = (name) => `wudu/${name}`;
const CLIPS = [
  {
    name: 'pray-1', scene: 'calm', title: 'تعلّم الصلاة ١', sub: 'Learn to pray · Part 1',
    lines: [
      { img: prayer('qiyam'), en: 'Before you pray, make wudu, and stand facing the qibla, the direction of the Kaaba in Makkah.', ar: 'قبل الصلاة توضّأ، ثم قف مستقبلًا القبلة، وهي جهة الكعبة في مكة.' },
      { img: prayer('qiyam'), en: 'Have the intention in your heart. You do not need to say it aloud.', ar: 'انوِ الصلاة بقلبك، ولا تحتاج إلى التلفّظ بالنية.' },
      { img: prayer('takbir'), en: 'Raise your hands to your shoulders or your ears, and say the words on the screen. They mean: Allah is the Greatest.', ar: 'ارفع يديك إلى حذو منكبيك أو أذنيك، وقل: الله أكبر.', dhikr: ['الله أكبر', 'Allahu akbar'] },
      { img: prayer('qabd'), en: 'Place your right hand over your left. This is recommended. Look at the place where you will prostrate.', ar: 'ضع يدك اليمنى على اليسرى، وهو سنة، وانظر إلى موضع سجودك.' },
      { img: prayer('qabd'), en: 'Recite Al-Fatiha, the opening chapter of the Quran. You can listen to it and learn it on this site.', ar: 'اقرأ سورة الفاتحة. ويمكنك أن تستمع إليها وتتعلمها في هذا الموقع.' },
      { img: prayer('ruku'), en: 'Say it again, and bow, with your back level and your hands on your knees.', ar: 'كبّر واركع، وظهرك مستوٍ ويداك على ركبتيك.', dhikr: ['الله أكبر', 'Allahu akbar'] },
      { img: prayer('ruku'), en: 'Be still, and say the words that mean: Glory be to my Lord, the Most Great.', ar: 'اطمئن في ركوعك، وقل: سبحان ربي العظيم.', dhikr: ['سبحان ربي العظيم', 'Subhana rabbiyal-‘azim'] },
      { img: prayer('itidal'), en: 'Then rise, and say the words that mean: Allah hears whoever praises Him.', ar: 'ثم ارفع من الركوع قائلًا: سمع الله لمن حمده.', dhikr: ['سمع الله لمن حمده', 'Sami‘a Allahu liman hamidah'] },
      { img: prayer('itidal'), en: 'Once you are standing upright, say: Our Lord, and to You belongs all praise.', ar: 'فإذا اعتدلت قائمًا فقل: ربنا ولك الحمد.', dhikr: ['ربنا ولك الحمد', 'Rabbana wa lakal-hamd'] },
      { img: prayer('itidal'), en: 'Do not rush. Being still in every position is a pillar of the prayer.', ar: 'لا تستعجل؛ فالطمأنينة في كل موضع ركن من أركان الصلاة.' },
    ],
  },
  {
    name: 'pray-2', scene: 'calm', title: 'تعلّم الصلاة ٢', sub: 'Learn to pray · Part 2',
    lines: [
      { img: prayer('sujud'), en: 'From standing, say: Allah is the Greatest, and go down into prostration.', ar: 'بعد القيام من الركوع كبّر واسجد.', dhikr: ['الله أكبر', 'Allahu akbar'] },
      { img: prayer('sujud'), en: 'Seven parts touch the ground: the forehead with the nose, both palms, both knees, and the toes of both feet.', ar: 'تسجد على سبعة أعضاء: الجبهة مع الأنف، والكفين، والركبتين، وأطراف القدمين.' },
      { img: prayer('sujud'), en: 'Be still, and say the words that mean: Glory be to my Lord, the Most High.', ar: 'اطمئن في سجودك، وقل: سبحان ربي الأعلى.', dhikr: ['سبحان ربي الأعلى', 'Subhana rabbiyal-a‘la'] },
      { img: prayer('jalsa'), en: 'Rise, saying: Allah is the Greatest. Sit calmly, and ask: My Lord, forgive me.', ar: 'ارفع مكبّرًا، واجلس مطمئنًا، وقل: رب اغفر لي.', dhikr: ['رب اغفر لي', 'Rabbighfir li'] },
      { img: prayer('sujud'), en: 'Prostrate a second time, just like the first. That completes one unit of prayer, called a rakah.', ar: 'اسجد السجدة الثانية كالأولى، وبذلك تتم ركعة كاملة.', show: 'Prostrate a second time, just like the first. That completes one unit of prayer, called a rak‘ah.' },
      { img: prayer('tashahhud'), en: 'Stand up and pray the second one in the same way. Then sit, and recite the tashahhud.', ar: 'ثم قم إلى الركعة الثانية وصلّها كذلك، ثم اجلس واقرأ التشهد.' },
      { img: prayer('tawarruk'), en: 'In the last sitting, after the tashahhud, ask Allah to send His blessings upon the Prophet Muhammad, peace be upon him.', ar: 'وفي الجلوس الأخير اقرأ التشهد، ثم الصلاة على النبي ﷺ.' },
      { img: prayer('tasleem'), en: 'Finish by turning your head to the right, and then to the left, saying each time: Peace be upon you, and the mercy of Allah.', ar: 'ثم سلّم عن يمينك، ثم عن يسارك، قائلًا: السلام عليكم ورحمة الله.', dhikr: ['السلام عليكم ورحمة الله', 'As-salamu ‘alaykum wa rahmatullah'] },
      { img: prayer('qiyam'), en: 'The dawn prayer has two units. The noon, afternoon and night prayers have four, and the sunset prayer has three.', ar: 'الفجر ركعتان، والظهر والعصر والعشاء أربع ركعات، والمغرب ثلاث.' },
      { img: prayer('qiyam'), en: 'Take it step by step. The full lessons on this site also explain where scholars differ.', ar: 'تعلّمها خطوة خطوة. وفي دروس الموقع التفصيل ومواضع اختلاف العلماء.' },
    ],
  },
  {
    name: 'wudu', scene: 'calm', title: 'تعلّم الوضوء', sub: 'Learn wudu',
    lines: [
      { img: wudu('niyyah'), en: 'Wudu is the washing before prayer. Intend it in your heart, and say: In the name of Allah.', ar: 'الوضوء طهارة قبل الصلاة. انوِه بقلبك، وقل: بسم الله.', dhikr: ['بسم الله', 'Bismillah'] },
      { img: wudu('hands'), en: 'Wash both hands three times, passing the water between your fingers.', ar: 'اغسل كفيك ثلاث مرات، وخلّل بين أصابعك.' },
      { img: wudu('mouth'), en: 'Rinse your mouth three times.', ar: 'تمضمض ثلاث مرات.' },
      { img: wudu('nose'), en: 'Sniff water gently into your nose, and blow it out, three times.', ar: 'استنشق الماء برفق ثم استنثره، ثلاث مرات.' },
      { img: wudu('face'), en: 'Wash your whole face three times, from the hairline to the chin, and from ear to ear.', ar: 'اغسل وجهك كله ثلاثًا، من منابت الشعر إلى الذقن، ومن الأذن إلى الأذن.' },
      { img: wudu('arm-right'), en: 'Wash your right arm three times, from the fingertips up to and including the elbow.', ar: 'اغسل يدك اليمنى ثلاثًا، من أطراف الأصابع إلى المرفق، والمرفق داخل في الغسل.' },
      { img: wudu('arm-left'), en: 'Then wash your left arm in the same way.', ar: 'ثم اغسل يدك اليسرى كذلك.' },
      { img: wudu('head'), en: 'With wet hands, wipe your head once, from the front to the back, and return to the front.', ar: 'امسح رأسك بيديك المبللتين مرة واحدة، من مقدمه إلى قفاه، ثم عد إلى مقدمه.' },
      { img: wudu('ears'), en: 'Wipe the inside and the back of your ears once.', ar: 'امسح أذنيك مرة واحدة، باطنهما وظاهرهما.' },
      { img: wudu('foot-right'), en: 'Wash your right foot three times, up to and including the ankle. Take care of the heel, and between the toes.', ar: 'اغسل رجلك اليمنى ثلاثًا إلى الكعبين مع الكعبين، وتعاهد العقب وما بين الأصابع.' },
      { img: wudu('foot-left'), en: 'Then wash your left foot in the same way.', ar: 'ثم اغسل رجلك اليسرى كذلك.' },
      { img: wudu('dhikr'), en: 'Then bear witness that there is no god but Allah alone, without partner, and that Muhammad is His servant and messenger.', ar: 'ثم قل: أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله.' },
      { img: wudu('dhikr'), en: 'Washing each part once is enough. Doing it three times is recommended. Now you are ready to pray.', ar: 'الواجب غسل العضو مرة، والثلاث سنة. وأنت الآن مستعد للصلاة.' },
    ],
  },
  {
    name: 'look-at-the-sky', scene: 'cosmos', title: 'انظر إلى السماء', sub: 'Look at the sky',
    lines: [
      { en: 'Look up on a clear night. What do you see?', ar: 'ارفع بصرك في ليلة صافية. ماذا ترى؟' },
      { en: 'More stars than you could ever count, and a moon that keeps its phases, month after month.', ar: 'نجومًا لا تستطيع عدّها، وقمرًا يحفظ منازله شهرًا بعد شهر.' },
      { en: 'Night follows day, and day follows night. Neither of them ever misses its turn.', ar: 'ليل يعقب النهار، ونهار يعقب الليل، لا يخلف أحدهما موعده.' },
      { ayahs: [36, 40, 40] },
      { en: 'When we see a small watch, we know that someone made it. Then what about the whole universe?', ar: 'نرى ساعة صغيرة فنعلم أن لها صانعًا. فكيف بهذا الكون كله؟' },
      { ayahs: [3, 190, 190] },
      { en: 'Such order points to the One who made it: Allah, the Creator of the heavens and the earth.', ar: 'هذا النظام يدل على من أتقنه: الله، خالق السماوات والأرض.' },
      { en: 'And He did not create you without a purpose. Think about it, and read the Quran for yourself.', ar: 'ولم يخلقك عبثًا. فتفكّر، واقرأ القرآن بنفسك.' },
    ],
  },
  {
    name: 'within-yourself', scene: 'seed', title: 'وفي نفسك آية', sub: 'A sign within yourself',
    lines: [
      { en: 'Put your hand on your chest for a moment. Your heart is beating, and you never had to ask it to.', ar: 'ضع يدك على صدرك لحظة. قلبك ينبض، ولم تأمره يومًا بذلك.' },
      { en: 'You breathe while you sleep. A small wound heals, while you are busy with something else.', ar: 'تتنفس وأنت نائم، ويلتئم جرحك الصغير وأنت مشغول عنه.' },
      { en: 'You came into this world knowing nothing. Then you learned to listen, to see, and to understand.', ar: 'جئت إلى الدنيا لا تعلم شيئًا، ثم صرت تسمع وتبصر وتفهم.' },
      { ayahs: [16, 78, 78] },
      { en: 'So where did we come from? The Quran asks us a simple question.', ar: 'فمن أين جئنا؟ يسألنا القرآن سؤالًا واضحًا.' },
      { ayahs: [52, 35, 35] },
      { en: 'Something does not come from nothing, and we did not create ourselves. There is a Creator, who made us, and who knows us.', ar: 'العدم لا يخلق شيئًا، ونحن لم نخلق أنفسنا. فلنا خالق أوجدنا وهو أعلم بنا.' },
      { ayahs: [51, 21, 21] },
      { en: 'Think about it honestly, and ask the One who created you to guide you.', ar: 'تفكّر بصدق، واسأل الذي خلقك أن يهديك.' },
    ],
  },
  {
    name: 'what-is-islam', scene: 'stars', title: 'ما الإسلام؟', sub: 'What is Islam?',
    lines: [
      { en: 'What is Islam? It is to submit to Allah alone: to worship only Him, and to follow His guidance.', ar: 'ما الإسلام؟ هو الاستسلام لله وحده: أن تعبده وحده وتتبع هداه.' },
      { en: 'Who is Allah? The Quran answers in four short verses.', ar: 'ومن هو الله؟ يجيب القرآن في أربع آيات قصيرة.' },
      { ayahs: [112, 1, 4] },
      { en: 'This is the message of all the prophets: Noah, Abraham, Moses, Jesus, and the last of them, Muhammad. Peace be upon them all.', ar: 'وهذه رسالة الأنبياء جميعًا: نوح وإبراهيم وموسى وعيسى، وخاتمهم محمد، عليهم الصلاة والسلام.' },
      { en: 'And in Islam, a person is not honoured for race or wealth.', ar: 'وفي الإسلام لا يُكرَم الإنسان بعِرقه ولا بماله.' },
      { ayahs: [49, 13, 13] },
      { en: 'Nobody can be forced to believe. Faith begins with a sincere heart.', ar: 'ولا يُكرَه أحد على الإيمان؛ فالإيمان يبدأ من قلب صادق.' },
      { en: 'So read the Quran, ask your questions, and ask Allah to show you the truth.', ar: 'فاقرأ القرآن، واطرح أسئلتك، واسأل الله أن يريك الحق.' },
    ],
  },
];

const meanings = readRows('edition-en.sahih.json.gz');
const meaningList = Object.values(meanings).find(Array.isArray);
const surahs = JSON.parse(readFileSync(join(REPO, 'backend/app/data/surahs.json')));
const surahName = (n) => surahs.find((x) => x.number === n).name_ar.normalize('NFC').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/ٱ/g, 'ا');

for (const clip of CLIPS) for (const line of clip.lines) {
  if (!line.ayahs) continue;
  const [s, from, to] = line.ayahs, all = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const row = (a) => { const r = meaningList[ayahId(s, a) - 1]; return typeof r === 'string' ? r : r.text ?? r.at(-1); };
  line.verse = all.map((a) => `${ayahText(s, a)}\u00a0﴿${arabic(a)}﴾`).join(' ');
  line.ref = `${surahName(s)} · ${from === to ? arabic(from) : `${arabic(from)}–${arabic(to)}`}`;
  line.show = all.map(row).join(' ');
  line.en = line.show.replace(/\[|\]/g, '').replace(/ - /g, ', ').replace(/["“”]/g, ''); // for the voice
}

const linesFile = arg('lines'), audio = arg('audio'), only = arg('only'), stills = arg('stills');
if (linesFile) { writeFileSync(linesFile, JSON.stringify(Object.fromEntries(CLIPS.map((x) => [x.name, x.lines.map((l) => l.en)])), null, 1)); process.exit(0); }
if (!audio) throw new Error('--lines <file> or --audio <dir> is required');

const HTML = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>${BASE_CSS}
.shade{background:linear-gradient(rgba(4,10,26,.45),rgba(4,10,26,.3) 60%,rgba(4,10,26,0) 80%)}
.head{position:absolute;top:76px;width:100%;text-align:center;font:700 38px/1.4 U;color:#f4dfae;text-shadow:0 2px 10px #0009}
.head small{display:block;font:500 23px U;color:#fffd;direction:ltr}
#body{position:absolute;top:205px;left:48px;right:48px;height:760px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center}
#body.pic{justify-content:flex-start}
img{width:600px;height:450px;border-radius:26px;box-shadow:0 14px 44px #0007;border:2px solid #f4dfae66}
.dhikr{font:400 46px/1.5 Q;color:#f4dfae}.dhikr small{display:block;font:500 22px/1.3 U;color:#fffc;direction:ltr}
.ar{font:700 37px/1.6 U;text-shadow:0 2px 10px #000b;text-wrap:balance}
.en{font:500 24px/1.45 U;color:#ffffffd9;direction:ltr;text-shadow:0 2px 8px #000b;text-wrap:balance}
.big .ar{font-size:47px}.big .en{font-size:28px}
.verse{font:400 50px/1.95 Q;text-shadow:0 2px 6px #000a,0 0 30px #000a;text-wrap:balance}.verse.long{font-size:41px}
.ref{font:600 23px U;color:#f4dfae}
</style><canvas id="c" width="${W}" height="${H}"></canvas><div class="shade"></div>
<div class="head"><span id="t"></span><small id="s"></small></div><div id="body"></div></html>`;

function play() {
  const { ease } = window, body = document.getElementById('body');
  const add = (parent, tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; parent.append(e); return e; };
  let clip, shown;
  window.load = async (next) => {
    clip = next; shown = null; document.getElementById('t').textContent = clip.title; document.getElementById('s').textContent = clip.sub;
    clip.pictures = {};
    for (const [key, src] of Object.entries(clip.images)) { const i = new Image(); i.src = src; await i.decode(); clip.pictures[key] = i; }
  };
  window.draw = (t) => {
    window.scene(clip.scene, t, Math.min(1, t / clip.total));
    const n = Math.max(0, clip.lines.findLastIndex((x) => t >= x.at - 0.3)), p = clip.lines[n];
    if (p !== shown) {
      shown = p; body.replaceChildren(); body.className = p.img ? 'pic' : 'big';
      if (p.img) body.append(clip.pictures[p.img]);
      if (p.dhikr) add(add(body, 'p', 'dhikr', p.dhikr[0]), 'small', '', p.dhikr[1]);
      if (p.verse) { add(body, 'p', `verse${p.verse.length > 190 ? ' long' : ''}`, p.verse); add(body, 'p', 'ref', p.ref); }
      if (p.ar) add(body, 'p', 'ar', p.ar);
      add(body, 'p', 'en', p.show || p.en);
      if (p.verse) body.className = '';
    }
    const last = n === clip.lines.length - 1, until = last ? clip.total : clip.lines[n + 1].at;
    const o = Math.min(ease((t - p.at + 0.3) / 0.35), last ? 1 : ease((until - 0.3 - t) / 0.2));
    const same = (q) => p.img && q?.img === p.img; // the picture stays while only the words change
    for (const e of body.children) e.style.opacity = e.tagName === 'IMG' && ((same(clip.lines[n - 1]) && t < p.until) || (same(clip.lines[n + 1]) && t > p.at + 0.4)) ? 1 : o;
    document.body.style.opacity = Math.min(ease(t / 0.5), ease((clip.total - t) / 0.7));
  };
}

const { browser, page } = await openStage(HTML, play);
for (const clip of CLIPS.filter((x) => !only || x.name === only)) {
  const time = JSON.parse(readFileSync(join(audio, `${clip.name}.json`)));
  const images = Object.fromEntries(clip.lines.filter((l) => l.img).map((l) => [l.img, `data:image/svg+xml;base64,${readFileSync(join(REPO, 'assets/img', `${l.img}.svg`)).toString('base64')}`]));
  const lines = clip.lines.map((l, i) => ({ ...l, at: time.lines[i][0], until: time.lines[i][1] }));
  await page.evaluate((x) => window.load(x), { ...clip, lines, images, total: time.total });
  if (stills) await takeStills(page, clip.name, lines.map((l) => (l.at + l.until) / 2), stills);
  else await encode(page, { name: clip.name, total: time.total, poster: 2.5, input: ['-i', join(audio, `${clip.name}.wav`)], filter: 'loudnorm=I=-16:TP=-1.5,aresample=44100' });
}
await browser.close();
