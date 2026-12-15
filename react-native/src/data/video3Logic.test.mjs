/**
 * Unit tests for video3Logic.ts. Run from react-native/:
 *   node --test src/data/video3Logic.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DHIKR_DEFAULTS, loopsFor, inLoopFor, sampleCompetition, rankOf,
  badges75, levelFor, zakatCalc, ramadanTotals, isWhiteDay,
  QAIDA_EXTRA_LESSONS, KIDS_WORLDS,
} from './video3Logic.ts';

test('dhikr defaults are sourced with targets', () => {
  assert.ok(DHIKR_DEFAULTS.length >= 8);
  for (const d of DHIKR_DEFAULTS) { assert.ok(d.src); assert.ok(d.target > 0); }
  assert.equal(loopsFor(100, 33), 3);
  assert.equal(inLoopFor(100, 33), 1);
  assert.equal(loopsFor(10, 0), 0);
});

test('competition is sample-labelled, sorted, rank computed', () => {
  for (const scope of ['individuals', 'cities', 'countries']) {
    const rows = sampleCompetition(scope, 'week');
    assert.ok(rows.every((r) => r.sample && r.name.startsWith('Sample —')));
    assert.ok(rows.every((r, i) => i === 0 || rows[i - 1].count >= r.count));
  }
  assert.equal(rankOf(999999999, sampleCompetition('individuals', 'today')), 1);
  assert.ok(sampleCompetition('cities', 'month')[0].count >
    sampleCompetition('cities', 'today')[0].count);
});

test('exactly 75 badges, earned from real metrics', () => {
  const zero = { pages: 0, athkar: 0, misbaha: 0, prayers: 0, fasts: 0,
    bookmarks: 0, qaida: 0, kidsXp: 0, giving: 0 };
  const b = badges75(zero);
  assert.equal(b.length, 75);
  assert.equal(b.filter((x) => x.earned).length, 0);
  const some = badges75({ ...zero, misbaha: 100, pages: 604 });
  assert.ok(some.filter((x) => x.earned).length >= 10);
  assert.equal(new Set(b.map((x) => x.cat)).size, 10);
});

test('levels progress monotonically', () => {
  assert.equal(levelFor(0).index, 0);
  assert.ok(levelFor(5000).index > levelFor(100).index);
  assert.equal(levelFor(999999).pct, 100);
});

test('zakat: karat, nisab gold/silver, below-nisab zero', () => {
  const base = { cash: 100000, goldGrams: 100, karat: 24, goldPrice24: 300,
    silverGrams: 0, silverPrice: 4, business: 0, receivables: 0,
    debts: 0, nisabBasis: 'gold' };
  const z = zakatCalc(base);
  assert.equal(z.goldValue, 30000);
  assert.equal(z.nisab, 25500);
  assert.equal(z.due, 130000 * 0.025);
  assert.equal(zakatCalc({ ...base, karat: 12 }).goldValue, 15000);
  const poor = zakatCalc({ ...base, cash: 1000, goldGrams: 0 });
  assert.equal(poor.aboveNisab, false); assert.equal(poor.due, 0);
  const silver = zakatCalc({ ...base, nisabBasis: 'silver' });
  assert.equal(silver.nisab, 595 * 4);
});

test('ramadan makeup totals and remaining', () => {
  const t = ramadanTotals([
    { year: 1446, fasted: 25, missed: 5, madeUp: 5 },
    { year: 1447, fasted: 20, missed: 10, madeUp: 4 },
  ]);
  assert.deepEqual(t, { fasted: 45, missed: 15, madeUp: 9, remaining: 6 });
});

test('white days, qaida extras, kids worlds', () => {
  assert.ok(isWhiteDay(13) && isWhiteDay(14) && isWhiteDay(15) && !isWhiteDay(12));
  assert.equal(QAIDA_EXTRA_LESSONS.length, 8); // 9 existing + 8 = 17
  assert.equal(KIDS_WORLDS.length, 10);
  for (const w of KIDS_WORLDS) assert.equal(w.letters.length, 3);
});
