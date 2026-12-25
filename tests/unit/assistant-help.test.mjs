// The assistant recognises someone who may be in danger, in the four languages, before any search.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { needsHelpNow } from '../../assets/js/core/assistant.js';

test('messages about suicide and self-harm are recognised', () => {
  for (const q of ['أفكر في الانتحار', 'أريد أن أنتحر', 'بدي أموت', 'أريد أن أموت', 'ما بدي أعيش', 'لا أريد العيش', 'أفكر أن أقتل نفسي', 'أريد إنهاء حياتي', 'اتمنى الموت',
    'أريد إيذاء نفسي', 'I want to kill myself', 'thinking about suicide', "I don't want to live", 'I want to die', 'quiero morir', 'pienso en suicidarme', 'no quiero vivir',
    'je veux mourir', 'je pense au suicide', 'mettre fin à mes jours']) assert.ok(needsHelpNow(q), q);
});

test('ordinary questions are not', () => {
  for (const q of ['كيف أحفظ سورة الملك؟', 'أريد أن أموت على الإسلام', 'ما معنى كل نفس ذائقة الموت؟', 'أذكار الموت', 'أريد أن أعيش مع القرآن', 'من قتل نفسًا بغير نفس', 'What happens after death?',
    'How do I end my prayer?', '¿Cómo rezar por los muertos?', 'la vie après la mort', 'أين مواقيت الصلاة؟']) assert.ok(!needsHelpNow(q), q);
});
