// Revision dates: practising a surah again before its date never postpones it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { loadMemo, recordCompletion, setMemorized } = await import('../../assets/js/core/memorization-store.js');
const { buildKnowledge, searchKnowledge } = await import('../../assets/js/core/assistant.js');

const next = (memo) => memo.surahs['112'].nextReview;

test('six completions in one day keep the revision of the next day', () => {
  const memo = loadMemo();
  for (let i = 0; i < 6; i += 1) recordCompletion(memo, 112, { today: '2026-12-01' });
  assert.equal(next(memo), '2026-12-02');
});

test('a due revision moves to the next interval; practice in between changes nothing', () => {
  const memo = loadMemo();
  recordCompletion(memo, 112, { today: '2026-12-01' });
  recordCompletion(memo, 112, { today: '2026-12-02' });
  assert.equal(next(memo), '2026-12-05');
  recordCompletion(memo, 112, { today: '2026-12-03' });
  assert.equal(next(memo), '2026-12-05');
  recordCompletion(memo, 112, { today: '2026-12-08' }); // three days late: counted from the day it was done
  assert.equal(next(memo), '2026-12-15');
});

test('mistakes bring the revision closer, one step a day, and never postpone it', () => {
  const memo = loadMemo();
  for (const today of ['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-12']) recordCompletion(memo, 112, { today });
  assert.equal(next(memo), '2026-12-26');
  recordCompletion(memo, 112, { clean: false, today: '2026-12-13' });
  assert.equal(next(memo), '2026-12-20');
  recordCompletion(memo, 112, { clean: false, today: '2026-12-13' });
  assert.equal(next(memo), '2026-12-20');
  const known = setMemorized(loadMemo(), 112, true, { today: '2026-12-01' });
  recordCompletion(known, 112, { clean: false, today: '2026-12-01' });
  assert.equal(next(known), '2026-12-02');
});

test('a ruling question is not answered from one shared word', () => {
  const passages = buildKnowledge({ lessons: [{ id: 'sunan', title: { ar: 'سنن الصلاة' }, blocks: [{ type: 'ul', items: ['التأمين بعد الفاتحة'] }, { type: 'p', text: 'المسح على الخفين رخصة' }] }] });
  assert.deepEqual(searchKnowledge(passages, 'ما حكم التأمين على الحياة؟'), []);
  assert.equal(searchKnowledge(passages, 'هل يجوز المسح على الخفين؟').length, 1);
  assert.equal(searchKnowledge(passages, 'ما حكم التأمين بعد الفاتحة؟').length, 1);
});
